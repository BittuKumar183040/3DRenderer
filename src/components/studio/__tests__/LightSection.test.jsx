import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as THREE from "three";
import LightSection from "../LightSection";
import { createLight, lightOf } from "../lights";

function lamp(key, named = true) {
  const group = createLight(key);
  if (named) group.userData.studioModelId = `model-${key}`;
  return group;
}

describe("LightSection", () => {
  it("renders nothing for an object without a light", () => {
    const { container } = render(<LightSection object={new THREE.Group()} root={new THREE.Group()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the type, colour and intensity of a point lamp", () => {
    const group = lamp("point");
    render(<LightSection object={group} root={group.parent || new THREE.Group()} />);
    expect(screen.getByRole("heading", { name: "Light" })).toBeInTheDocument();
    expect(screen.getByText("Point")).toBeInTheDocument();
    expect(screen.getByText("Point light")).toBeInTheDocument();
    expect(screen.getByLabelText("Light colour")).toHaveValue("#fff3d6");
    expect(screen.getByLabelText(/Intensity/)).toHaveValue("32");
  });

  it("changes the light colour", () => {
    const group = lamp("point");
    const light = lightOf(group);
    render(<LightSection object={group} root={new THREE.Group()} />);
    fireEvent.change(screen.getByLabelText("Light colour"), { target: { value: "#00ff00" } });
    expect(light.color.getHexString()).toBe("00ff00");
  });

  it("changes the light intensity and shows the new value", () => {
    const group = lamp("point");
    const light = lightOf(group);
    render(<LightSection object={group} root={new THREE.Group()} />);
    fireEvent.change(screen.getByLabelText(/Intensity/), { target: { value: "80" } });
    expect(light.intensity).toBe(80);
    expect(screen.getByText("80")).toBeInTheDocument();
  });

  it("shows distance and decay for point and spot lamps", () => {
    const point = lamp("point");
    const { unmount } = render(<LightSection object={point} root={new THREE.Group()} />);
    expect(screen.getByLabelText(/Distance/)).toHaveValue("0");
    expect(screen.getByLabelText(/Decay/)).toHaveValue("2");
    expect(screen.queryByLabelText(/Angle/)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Distance/), { target: { value: "12.5" } });
    expect(lightOf(point).distance).toBe(12.5);
    fireEvent.change(screen.getByLabelText(/Decay/), { target: { value: "1.5" } });
    expect(lightOf(point).decay).toBe(1.5);
    unmount();

    const spot = lamp("spot");
    render(<LightSection object={spot} root={new THREE.Group()} />);
    expect(screen.getByText("Spot")).toBeInTheDocument();
    expect(screen.getByLabelText(/Distance/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Decay/)).toBeInTheDocument();
  });

  it("changes the spot angle and penumbra", () => {
    const group = lamp("spot");
    const light = lightOf(group);
    render(<LightSection object={group} root={new THREE.Group()} />);
    const angle = screen.getByLabelText(/Angle/);
    expect(angle).toHaveValue(String(Math.round((light.angle * 180) / Math.PI)));
    fireEvent.change(angle, { target: { value: "45" } });
    expect((light.angle * 180) / Math.PI).toBeCloseTo(45, 5);
    fireEvent.change(screen.getByLabelText(/Penumbra/), { target: { value: "0.6" } });
    expect(light.penumbra).toBeCloseTo(0.6, 5);
  });

  it("toggles cast shadows", () => {
    const group = lamp("point");
    const light = lightOf(group);
    render(<LightSection object={group} root={new THREE.Group()} />);
    const toggle = screen.getByLabelText("Cast shadows");
    expect(toggle).toBeChecked();
    fireEvent.click(toggle);
    expect(light.castShadow).toBe(false);
    expect(toggle).not.toBeChecked();
  });

  it("hides shadow, distance and decay controls for an ambient lamp", () => {
    const group = lamp("ambient");
    render(<LightSection object={group} root={new THREE.Group()} />);
    expect(screen.getByText("Ambient")).toBeInTheDocument();
    expect(screen.queryByLabelText("Cast shadows")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Distance/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Decay/)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Intensity/)).toHaveValue("1.1");
  });

  it("uses the sun intensity range", () => {
    const group = lamp("sun");
    render(<LightSection object={group} root={new THREE.Group()} />);
    const intensity = screen.getByLabelText(/Intensity/);
    expect(intensity).toHaveAttribute("max", "10");
    expect(intensity).toHaveAttribute("step", "0.1");
    expect(screen.queryByLabelText(/Distance/)).not.toBeInTheDocument();
  });

  it("lists every inserted lamp with its own intensity slider", () => {
    const root = new THREE.Group();
    const point = lamp("point");
    const spot = lamp("spot");
    root.add(point, spot);
    render(<LightSection object={point} root={root} />);
    expect(screen.getByRole("heading", { name: "All lights (2)" })).toBeInTheDocument();
    const sliders = screen.getAllByRole("slider");
    // Intensity + distance + decay for the active lamp, then one per extra lamp.
    expect(sliders).toHaveLength(5);
    const spotSlider = sliders[sliders.length - 1];
    fireEvent.change(spotSlider, { target: { value: "150" } });
    expect(lightOf(spot).intensity).toBe(150);
  });

  it("does not list lamps that belong to the studio", () => {
    const root = new THREE.Group();
    const inserted = lamp("point");
    const studioLamp = lamp("point", false);
    root.add(inserted, studioLamp);
    render(<LightSection object={inserted} root={root} />);
    expect(screen.queryByRole("heading", { name: /All lights/ })).not.toBeInTheDocument();
  });
});
