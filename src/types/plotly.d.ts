declare module 'plotly.js-dist-min' {
  export interface PlotlyHTMLElement extends HTMLElement {
    on(event: string, callback: (data: unknown) => void): void;
  }
  const Plotly: {
    newPlot: (
      root: HTMLElement | string,
      data: Array<Record<string, unknown>>,
      layout?: Record<string, unknown>,
      config?: Record<string, unknown>
    ) => Promise<PlotlyHTMLElement>;
    react: (
      root: HTMLElement | string,
      data: Array<Record<string, unknown>>,
      layout?: Record<string, unknown>,
      config?: Record<string, unknown>
    ) => Promise<PlotlyHTMLElement>;
    purge: (root: HTMLElement | string) => void;
    Plots: {
      resize: (root: HTMLElement | string) => void;
    };
  };
  export default Plotly;
}
