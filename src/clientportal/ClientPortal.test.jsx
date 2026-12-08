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
