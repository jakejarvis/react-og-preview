import * as React from "react";

type PortalContainer =
  | HTMLElement
  | ShadowRoot
  | React.RefObject<HTMLElement | ShadowRoot | null>
  | null
  | undefined;

type UsePortalContainerResult = {
  /** The container the overlay's portal renders into: the one given, or else the one an enclosing overlay passes down. */
  container: PortalContainer;
};

const PortalContainerContext = React.createContext<PortalContainer>(undefined);

function usePortalContainer(container: PortalContainer): UsePortalContainerResult {
  const inherited = React.useContext(PortalContainerContext);
  return { container: container !== undefined ? container : inherited };
}

export {
  PortalContainerContext,
  usePortalContainer,
  type PortalContainer,
  type UsePortalContainerResult,
};
