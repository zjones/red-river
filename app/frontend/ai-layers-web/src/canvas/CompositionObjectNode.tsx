import { CompositionObjectType } from "../api/types";
import { parseObjectData } from "./objectData";
import { EllipseRenderer } from "./renderers/EllipseRenderer";
import { ImageRenderer } from "./renderers/ImageRenderer";
import { PlaceholderRenderer } from "./renderers/PlaceholderRenderer";
import { RectangleRenderer } from "./renderers/RectangleRenderer";
import { TextRenderer } from "./renderers/TextRenderer";
import type { RendererProps } from "./renderers/types";
import type { CanvasObject } from "../types/canvas";

type CompositionObjectNodeProps = Omit<RendererProps<unknown>, "objectItem" | "data"> & {
  objectItem: CanvasObject;
};

export function CompositionObjectNode(props: CompositionObjectNodeProps) {
  const { objectItem } = props;

  if (objectItem.type === CompositionObjectType.Rectangle) {
    return (
      <RectangleRenderer
        {...props}
        data={parseObjectData(CompositionObjectType.Rectangle, objectItem.dataJson)}
      />
    );
  }

  if (objectItem.type === CompositionObjectType.Ellipse) {
    return (
      <EllipseRenderer
        {...props}
        data={parseObjectData(CompositionObjectType.Ellipse, objectItem.dataJson)}
      />
    );
  }

  if (objectItem.type === CompositionObjectType.Text) {
    return (
      <TextRenderer
        {...props}
        data={parseObjectData(CompositionObjectType.Text, objectItem.dataJson)}
      />
    );
  }

  if (objectItem.type === CompositionObjectType.Image) {
    return (
      <ImageRenderer
        {...props}
        data={parseObjectData(CompositionObjectType.Image, objectItem.dataJson)}
      />
    );
  }

  return (
    <PlaceholderRenderer
      {...props}
      data={parseObjectData(CompositionObjectType.Placeholder, objectItem.dataJson)}
    />
  );
}
