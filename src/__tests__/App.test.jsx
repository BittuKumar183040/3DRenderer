import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "../App";

vi.mock("../components/module/FileUpload", () => ({
  default: ({ fileData, onOpenStudio }) => (
    <div>
      <span>home screen</span>
      <button onClick={onOpenStudio}>open studio</button>
      <button onClick={() => fileData({ name: "model.glb", extension: "glb" })}>open file</button>
    </div>
  ),
}));

vi.mock("../components/renderer/Studio/Studio", () => ({
  default: ({ file, onExit }) => (
    <div>
      <span>viewer {file.name}</span>
      <button onClick={onExit}>leave viewer</button>
    </div>
  ),
}));

vi.mock("../components/studio/StudioPage", () => ({
  default: ({ onExit }) => (
    <div>
      <span>studio page</span>
      <button onClick={onExit}>leave studio</button>
    </div>
  ),
}));

beforeEach(() => {
  window.history.pushState({}, "", "/");
  document.body.className = "";
});

describe("App routing", () => {
  it("shows the home screen at the root path", () => {
    render(<App />);
    expect(screen.getByText("home screen")).toBeInTheDocument();
    expect(screen.queryByText("studio page")).not.toBeInTheDocument();
    expect(document.body).not.toHaveClass("is-viewing");
  });

  it("opens the studio and changes the URL", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "open studio" }));
    expect(screen.getByText("studio page")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/studio");
    expect(document.body).toHaveClass("is-viewing");
  });

  it("leaves the studio back to the home screen", () => {
    window.history.pushState({}, "", "/studio");
    render(<App />);
    expect(screen.getByText("studio page")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "leave studio" }));
    expect(screen.getByText("home screen")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/");
    expect(document.body).not.toHaveClass("is-viewing");
  });

  it("treats a trailing slash on the studio path as the studio", () => {
    window.history.pushState({}, "", "/studio/");
    render(<App />);
    expect(screen.getByText("studio page")).toBeInTheDocument();
  });

  it("opens the viewer after a file is chosen", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "open file" }));
    expect(screen.getByText("viewer model.glb")).toBeInTheDocument();
    expect(document.body).toHaveClass("is-viewing");
  });

  it("leaves the viewer back to the home screen", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "open file" }));
    fireEvent.click(screen.getByRole("button", { name: "leave viewer" }));
    expect(screen.getByText("home screen")).toBeInTheDocument();
    expect(document.body).not.toHaveClass("is-viewing");
  });

  it("follows browser back and forward navigation", () => {
    render(<App />);
    window.history.pushState({}, "", "/studio");
    fireEvent(window, new PopStateEvent("popstate"));
    expect(screen.getByText("studio page")).toBeInTheDocument();
    window.history.pushState({}, "", "/");
    fireEvent(window, new PopStateEvent("popstate"));
    expect(screen.getByText("home screen")).toBeInTheDocument();
  });

  it("follows a popstate to the studio from a fresh mount", () => {
    window.history.pushState({}, "", "/studio");
    render(<App />);
    expect(screen.getByText("studio page")).toBeInTheDocument();
    window.history.pushState({}, "", "/");
    fireEvent(window, new PopStateEvent("popstate"));
    expect(screen.getByText("home screen")).toBeInTheDocument();
  });

  it("removes the is-viewing body class on unmount", () => {
    window.history.pushState({}, "", "/studio");
    const { unmount } = render(<App />);
    expect(document.body).toHaveClass("is-viewing");
    unmount();
    expect(document.body).not.toHaveClass("is-viewing");
  });

  it("blocks the browser context menu", () => {
    render(<App />);
    const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
});
