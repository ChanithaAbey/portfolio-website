"use client";

/**
 * Contact shadows, baked once. Adapted from @react-three/drei's ContactShadows
 * (MIT, drei 10.7.9) with the same materials, passes and output; the only
 * change is when the work happens. drei compiled its depth and blur shaders
 * synchronously inside its first bake, a long task in the middle of a scroll.
 * Here they are compiled in parallel (KHR_parallel_shader_compile) while the
 * statue is being prepared (`gate.warmed` says when), and the shadow is baked
 * in the first frame after `gate.shown` is set, the frame the statue first
 * appears in its starting pose, as drei's first bake was. A new colour (a theme
 * change, a click rather than a scroll) bakes again on the next frame, as in
 * drei, so the shadow never blinks. The plane stays hidden until first baked.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Mesh, MeshDepthMaterial, OrthographicCamera, PlaneGeometry, ShaderMaterial, WebGLRenderTarget, type Group, type Material, type Object3D, type Scene, type WebGLRenderer } from "three";
import { HorizontalBlurShader, VerticalBlurShader } from "three-stdlib";

type Props = {
  scale: number;
  far: number;
  blur: number;
  resolution: number;
  opacity: number;
  color: string;
  position: [number, number, number];
  gate: ShadowGate;
  /** Called once the shadow has been drawn into its texture. */
  onBaked?: () => void;
};

/** Shared with the statue: when the shaders are ready, and when to bake. */
export type ShadowGate = {
  /** Set by the statue once it is visible: bake on the next frame. */
  shown: boolean;
  /** Called by the shadow once its shaders have compiled. */
  warmed: () => void;
};

/** Resolves once every program the given materials use has finished compiling. */
function settled(gl: WebGLRenderer, materials: Material[]) {
  return new Promise<void>((resolve) => {
    const props = gl.properties as unknown as { get(m: Material): { currentProgram?: { isReady(): boolean } } };
    const check = () => {
      if (materials.every((m) => props.get(m).currentProgram?.isReady() ?? true)) resolve();
      else window.setTimeout(check, 10);
    };
    check();
  });
}

type Parts = ReturnType<typeof makeParts>;

function makeParts(resolution: number, width: number, height: number, color: string, far: number) {
  const renderTarget = new WebGLRenderTarget(resolution, resolution);
  const renderTargetBlur = new WebGLRenderTarget(resolution, resolution);
  renderTargetBlur.texture.generateMipmaps = renderTarget.texture.generateMipmaps = false;
  const planeGeometry = new PlaneGeometry(width, height).rotateX(Math.PI / 2);
  const blurPlane = new Mesh(planeGeometry);
  const depthMaterial = new MeshDepthMaterial();
  depthMaterial.depthTest = depthMaterial.depthWrite = false;
  depthMaterial.onBeforeCompile = (shader) => {
    shader.uniforms = { ...shader.uniforms, ucolor: { value: new Color(color) } };
    shader.fragmentShader = shader.fragmentShader.replace(
      `void main() {`,
      `uniform vec3 ucolor;
           void main() {
          `,
    );
    // Colour the shadow, multiplied by the falloff so the centre stays darker.
    shader.fragmentShader = shader.fragmentShader.replace(
      "vec4( vec3( 1.0 - fragCoordZ ), opacity );",
      "vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );",
    );
  };
  const horizontalBlurMaterial = new ShaderMaterial(HorizontalBlurShader);
  const verticalBlurMaterial = new ShaderMaterial(VerticalBlurShader);
  verticalBlurMaterial.depthTest = horizontalBlurMaterial.depthTest = false;
  const shadowCamera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0, far);
  return { renderTarget, renderTargetBlur, planeGeometry, blurPlane, depthMaterial, horizontalBlurMaterial, verticalBlurMaterial, shadowCamera };
}

function disposeParts(p: Parts) {
  p.renderTarget.dispose();
  p.renderTargetBlur.dispose();
  p.planeGeometry.dispose();
  p.depthMaterial.dispose();
  p.horizontalBlurMaterial.dispose();
  p.verticalBlurMaterial.dispose();
}

/**
 * Starts compiling the depth pass (as the scene's meshes will be drawn with
 * it) and both blur passes, without waiting on them; resolves when ready.
 */
function warmParts(gl: WebGLRenderer, scene: Scene, p: Parts, skip: Object3D | null) {
  // The depth material is the scene's override in the bake, so compile it on
  // each mesh in turn, as those meshes will be drawn with it.
  const swapped: Array<[Mesh, Material | Material[]]> = [];
  scene.traverse((o: Object3D) => {
    const m = o as Mesh;
    if (m.isMesh && m.parent !== skip) {
      swapped.push([m, m.material]);
      m.material = p.depthMaterial;
    }
  });
  // Every pass draws into a render target, which picks the shader variant
  // (linear output, no tone mapping): compile with one bound, as in the bake.
  const target = gl.getRenderTarget();
  gl.setRenderTarget(p.renderTarget);
  try {
    gl.compile(scene, p.shadowCamera);
    p.blurPlane.material = p.horizontalBlurMaterial;
    gl.compile(p.blurPlane, p.shadowCamera);
    p.blurPlane.material = p.verticalBlurMaterial;
    gl.compile(p.blurPlane, p.shadowCamera);
  } finally {
    for (const [m, mat] of swapped) m.material = mat;
    gl.setRenderTarget(target);
  }
  return settled(gl, [p.depthMaterial, p.horizontalBlurMaterial, p.verticalBlurMaterial]);
}

function blurShadows(gl: WebGLRenderer, p: Parts, amount: number) {
  p.blurPlane.visible = true;
  p.blurPlane.material = p.horizontalBlurMaterial;
  p.horizontalBlurMaterial.uniforms.tDiffuse.value = p.renderTarget.texture;
  p.horizontalBlurMaterial.uniforms.h.value = amount / 256;
  gl.setRenderTarget(p.renderTargetBlur);
  gl.render(p.blurPlane, p.shadowCamera);
  p.blurPlane.material = p.verticalBlurMaterial;
  p.verticalBlurMaterial.uniforms.tDiffuse.value = p.renderTargetBlur.texture;
  p.verticalBlurMaterial.uniforms.v.value = amount / 256;
  gl.setRenderTarget(p.renderTarget);
  gl.render(p.blurPlane, p.shadowCamera);
  p.blurPlane.visible = false;
}

/** drei's bake: the scene's depth from below, through two blur passes, twice. */
function bakeShadow(gl: WebGLRenderer, scene: Scene, p: Parts, group: Group, blur: number) {
  const background = scene.background;
  const override = scene.overrideMaterial;
  group.visible = false;
  scene.background = null;
  scene.overrideMaterial = p.depthMaterial;
  gl.setRenderTarget(p.renderTarget);
  gl.render(scene, p.shadowCamera);
  blurShadows(gl, p, blur);
  blurShadows(gl, p, blur * 0.4);
  gl.setRenderTarget(null);
  group.visible = true;
  scene.overrideMaterial = override;
  scene.background = background;
}

export function ContactShadows({ scale, far, blur, resolution, opacity, color, position, gate, onBaked }: Props) {
  const ref = useRef<Group>(null);
  const get = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);
  const parts = useMemo(() => makeParts(resolution, scale, scale, color, far), [resolution, scale, color, far]);
  useEffect(() => () => disposeParts(parts), [parts]);

  // Compile the shaders now; bake once they are ready and the statue is shown.
  const warm = useRef<"cold" | "warming" | "ready">("cold");
  const baked = useRef(false);
  const everBaked = useRef(false);
  useEffect(() => {
    warm.current = "warming";
    baked.current = false;
    let live = true;
    const { gl, scene } = get();
    void warmParts(gl, scene, parts, ref.current).then(() => {
      if (!live) return;
      warm.current = "ready";
      gate.warmed();
      invalidate();
    });
    return () => {
      live = false;
      warm.current = "cold";
    };
  }, [parts, get, invalidate, gate]);

  useFrame(() => {
    const group = ref.current;
    if (!group || baked.current || !gate.shown) return;
    if (warm.current !== "ready" && !everBaked.current) return;
    baked.current = everBaked.current = true;
    const { gl, scene } = get();
    bakeShadow(gl, scene, parts, group, blur);
    onBaked?.();
  });

  return (
    <group ref={ref} rotation-x={Math.PI / 2} position={position} visible={false}>
      <mesh geometry={parts.planeGeometry} scale={[1, -1, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial transparent map={parts.renderTarget.texture} opacity={opacity} depthWrite={false} />
      </mesh>
      <primitive object={parts.shadowCamera} />
    </group>
  );
}
