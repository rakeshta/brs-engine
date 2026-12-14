import { AAMember, BrsType } from "brs-engine";
import { FieldKind, FieldModel } from "../SGTypes";
import { Panel } from "./Panel";
export declare class GridPanel extends Panel {
    readonly name: string;
    readonly defaultFields: FieldModel[];
    private readonly leftLabel;
    private readonly rightLabel;
    private readonly labelsAreaHeight;
    private readonly labelOffsetX;
    private readonly labelOffsetY;
    nextPanelCallback?: (panel: Panel) => void;
    clearNextPanelCallback?: () => void;
    private nextPanelForwarded;
    private processingItemFocus;
    private lastNextPanelIndex;
    constructor(initializedFields?: AAMember[], name?: string);
    setValue(index: string, value: BrsType, alwaysNotify?: boolean, kind?: FieldKind): void;
    setNodeFocus(focusOn: boolean): boolean;
    private onItemFocusChanged;
}
//# sourceMappingURL=GridPanel.d.ts.map