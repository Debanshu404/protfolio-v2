import React, { createContext, useContext } from "react";

export const LoaderContext = createContext({ loaderDone: false });

export function useLoaderDone() {
  return useContext(LoaderContext).loaderDone;
}

export default LoaderContext;

