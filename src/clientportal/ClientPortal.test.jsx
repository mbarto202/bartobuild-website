import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ClientPortal from "./ClientPortal";

const renderClientPortal = () => {
  render(
    <MemoryRouter>
      <ClientPortal />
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
