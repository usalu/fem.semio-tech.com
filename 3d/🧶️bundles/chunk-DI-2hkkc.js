const wasmMissing = () => {
  throw new Error("wasm pkg not built — run the matching wasm build target");
};
const wasmJson = () => "{}";
const dagLodScaleJson = () => '[{"id":"minimap","name":"Minimap","description":"Whole-graph silhouette; fill only.","maxZoom":0.4},{"id":"overview","name":"Overview","description":"Node icons only.","maxZoom":0.6},{"id":"compact","name":"Compact","description":"Horizontal abbreviations.","maxZoom":0.8},{"id":"normal","name":"Normal","description":"Vertical names with sections; channel abbreviations on ports.","maxZoom":1.5},{"id":"detail","name":"Detail","description":"Channel names on ports, port handles, and control text.","maxZoom":2.75},{"id":"micro","name":"Micro","description":"Full channel names on ports and maximum node fidelity.","maxZoom":1.7976931348623157e+308}]';
async function initWasm() {
}
const initSync = () => {
};
class FlowSession {
  lodScaleJson() {
    return dagLodScaleJson();
  }
  attachCanvas() {
    return Promise.resolve();
  }
  setSize() {
  }
  renderFrame() {
  }
  loadSnapshotJson() {
  }
  snapshotJson() {
    return "{}";
  }
  setCatalogueJson() {
  }
  catalogueJson() {
    return "[]";
  }
  setNeuronKindInfosJson() {
  }
  setComputingProgress() {
  }
  setAutomaticLod() {
  }
  setForcedDrawLodLabel() {
  }
  setCanvasThemeJson() {
  }
  setCamera() {
  }
  viewport() {
    return { x: 0, y: 0, zoom: 1 };
  }
  pointerDownScreen() {
  }
  pointerMoveScreen() {
  }
  pointerUpScreen() {
  }
  wheelScreen() {
  }
  labelOverlayPaintStateJson() {
    return '{"labels":[]}';
  }
  sliderOverlayStateJson() {
    return '{"sliders":[]}';
  }
  selectionUnionBoundsScreenJson() {
    return "{}";
  }
  selectionPreviewPointsJson() {
    return "[]";
  }
  selectionPreviewCrossing() {
    return false;
  }
  selectedWidgetIds() {
    return "[]";
  }
  hoveredWidgetId() {
    return void 0;
  }
  hoveredChannelJson() {
    return "{}";
  }
  pickTargetsAtScreenJson() {
    return "[]";
  }
  previewText() {
    return "";
  }
  preselectWidgetIdsJson() {
    return "[]";
  }
  previewOffWidgetIds() {
    return "[]";
  }
  alignSelection() {
  }
  undo() {
    return false;
  }
  redo() {
    return false;
  }
  selectAll() {
  }
  deleteSelection() {
  }
  addWidget() {
    return "";
  }
  setGhostWidget() {
  }
  clearGhostWidget() {
  }
  worldFromScreen() {
    return '{"x":0,"y":0}';
  }
  applyEvalOutputsJson() {
  }
  setSliderValue() {
  }
  setNeuronParams() {
  }
  setSelection() {
  }
  setPreviewOff() {
  }
  syncFromSceneJson() {
  }
}
class GraphSession {
  lodScaleJson() {
    return dagLodScaleJson();
  }
  syncFromSceneJson() {
  }
  syncFromScenePack() {
  }
  labelOverlayPaintStateJson() {
    return '{"labels":[]}';
  }
  selectionUnionBoundsScreenJson() {
    return "{}";
  }
  selectionPreviewPointsJson() {
    return "[]";
  }
  selectionPreviewCrossing() {
    return false;
  }
  selectionPreviewMethod() {
    return "rectangle";
  }
  selectedNodeIdsJson() {
    return "[]";
  }
  hoveredNodeId() {
    return null;
  }
  hoveredChannelJson() {
    return "{}";
  }
  viewport() {
    return { x: 0, y: 0, zoom: 1 };
  }
  pointerDownScreen() {
  }
  pointerMoveScreen() {
  }
  pointerUpScreen() {
  }
  wheelScreen() {
  }
}
class EditorSession {
  syncFromSceneJson() {
  }
  syncFromScenePack() {
  }
  setText() {
  }
  text() {
    return "";
  }
  caret() {
    return 0;
  }
  anchor() {
    return 0;
  }
  pointerDownScreen() {
  }
  pointerMoveScreen() {
  }
  pointerUpScreen() {
  }
  wheelScrollScreen() {
  }
  insertText() {
  }
  backspace() {
  }
  deleteForward() {
  }
  selectAll() {
  }
  replaceSelection() {
  }
  selectionText() {
    return "";
  }
  hoverTokenRangeJson() {
    return "null";
  }
  setHoverRange() {
  }
  cameraJson() {
    return "{}";
  }
}
class DagSession {
  lodScaleJson() {
    return dagLodScaleJson();
  }
}
class BoardSession {
  lodScaleJson() {
    return dagLodScaleJson();
  }
}
class WriterSession {
}
class ImperativeSession {
}
class SequenceSession {
}
class RasterSession {
}
class MapSession {
}
class Puzzle3dPrecomputeSession {
}
class TrinitySession {
}
const render_drawing_scene = wasmMissing;
const export_drawing_svg = wasmMissing;
const export_drawing_pdf = wasmMissing;
const dispose_drawing = () => {
};
const trace_drawing_bitmap = wasmMissing;
const boolean_drawing_segments = wasmMissing;
const tessellate = async () => JSON.stringify({ positions: [], normals: [], index: [], edges: [], points: [], faceGroups: [] });
const dispose = () => {
};
const evaluate = wasmMissing;
const ruleQueryJson = wasmJson;
const boardComputeEdgeBezier = wasmJson;
const boardHandlePositionCircle = wasmJson;
const boardHandlePositionRectangle = wasmJson;
const boardRedrawLayoutSnapshotJson = wasmJson;
export {
  BoardSession,
  DagSession,
  EditorSession,
  FlowSession,
  GraphSession,
  ImperativeSession,
  MapSession,
  Puzzle3dPrecomputeSession,
  RasterSession,
  SequenceSession,
  TrinitySession,
  WriterSession,
  boardComputeEdgeBezier,
  boardHandlePositionCircle,
  boardHandlePositionRectangle,
  boardRedrawLayoutSnapshotJson,
  boolean_drawing_segments,
  initWasm as default,
  dispose,
  dispose_drawing,
  evaluate,
  export_drawing_pdf,
  export_drawing_svg,
  initSync,
  render_drawing_scene,
  ruleQueryJson,
  tessellate,
  trace_drawing_bitmap
};
