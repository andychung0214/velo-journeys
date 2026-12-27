import * as T from 'three';

// 世界座標以公尺為單位。在放置到賽道之前，以地面原點至頂點的高度校準。
// 地下基礎不計入高度，預設三軸使用相同倍率。少數有公開面寬資料的建築另行校準。
export function scaleLandmark<TModel extends T.Object3D>(model: TModel, metres: number, width?: number) {
  const bounds = new T.Box3().setFromObject(model, true);
  const ratio = metres / bounds.max.y;
  const across = width ? width / (bounds.max.x - bounds.min.x) : ratio;
  model.scale.set(across, ratio, across);
  return model;
}

// 遠方高樓、山峰的能見距離遠大於街屋。獨立調整其霧距，保留道路原有的繪製範圍。
export function skylineLandmark(root: T.Object3D, fogFactor = 0.27) {
  const copies = new Map<T.Material, T.Material>();
  function extend(original: T.Material) {
    let material = copies.get(original);
    if (material) return material;
    material = original.clone();
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <fog_vertex>',
        `#include <fog_vertex>
       #ifdef USE_FOG
         vFogDepth *= ${fogFactor.toFixed(3)};
       #endif`,
      );
    };
    material.customProgramCacheKey = () => 'landmark-distance-' + fogFactor;
    copies.set(original, material);
    return material;
  }
  root.traverse((child) => {
    if (child instanceof T.Mesh)
      child.material = Array.isArray(child.material) ? child.material.map(extend) : extend(child.material);
  });
}
