import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ClientPortal from "./ClientPortal";

beforeEach(() => {
  localStorage.clear();
});

const renderClientPortal = () => {
  render(
    <MemoryRouter initialEntries={["/client-portal"]}>
      <Routes>
        <Route path="/client-portal" element={<ClientPortal />} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );
};

test("shows an error when the client code is blank", async () => {
  renderClientPortal();

  userEvent.click(screen.getByRole("button", { name: "Continue" }));

  expect(
    await screen.findByText("Please enter your client code."),
  ).toBeInTheDocument();
});

test("shows an error when the client code is invalid", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
  });

  renderClientPortal();

  userEvent.type(screen.getByPlaceholderText("Enter client code"), "TT-WRONG1");

  userEvent.click(screen.getByRole("button", { name: "Continue" }));

  expect(
    await screen.findByText("Invalid or inactive client code."),
  ).toBeInTheDocument();

  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:8080/api/tracker/validate?clientCode=TT-WRONG1",
  );
});

test("stores a valid normalized code and opens the dashboard", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
  });

  renderClientPortal();

  userEvent.type(
    screen.getByPlaceholderText("Enter client code"),
    " tt-demo00 ",
  );

  userEvent.click(screen.getByRole("button", { name: "Continue" }));

  expect(await screen.findByText("Dashboard page")).toBeInTheDocument();

  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:8080/api/tracker/validate?clientCode=TT-DEMO00",
  );

  expect(localStorage.getItem("clientCode")).toBe("TT-DEMO00");
});

test("shows an error when the backend cannot be reached", async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error("Network error"));

  renderClientPortal();

  userEvent.type(screen.getByPlaceholderText("Enter client code"), "TT-DEMO00");

  userEvent.click(screen.getByRole("button", { name: "Continue" }));

  expect(
    await screen.findByText(
      "Unable to connect to the server. Please try again.",
    ),
  ).toBeInTheDocument();

  expect(localStorage.getItem("clientCode")).toBeNull();
});
