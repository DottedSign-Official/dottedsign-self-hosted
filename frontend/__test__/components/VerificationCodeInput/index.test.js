import "@testing-library/jest-dom";
import React from "react";
import { fireEvent } from "@testing-library/react";
import { setup } from "../../helpers/setup";
import VerificationCodeInput from "../../../components/VerificationCodeInput";

describe("VerificationCodeInput", () => {
  it("should render 6 inputs by default.", () => {
    const { screen } = setup(<VerificationCodeInput />);

    expect(screen.getAllByRole("textbox")).toHaveLength(6);
  });

  it("should render the number of inputs given by the length prop.", () => {
    const { screen } = setup(<VerificationCodeInput length={4} />);

    expect(screen.getAllByRole("textbox")).toHaveLength(4);
  });

  it("should prefill inputs from the value prop.", () => {
    const { screen } = setup(<VerificationCodeInput length={4} value="12" />);

    const inputs = screen.getAllByRole("textbox");
    expect(inputs[0]).toHaveValue("1");
    expect(inputs[1]).toHaveValue("2");
    expect(inputs[2]).toHaveValue("");
    expect(inputs[3]).toHaveValue("");
  });

  it("should pass the placeholder prop down to every input.", () => {
    const { screen } = setup(
      <VerificationCodeInput length={2} placeholder="-" />,
    );

    screen.getAllByRole("textbox").forEach((input) => {
      expect(input).toHaveAttribute("placeholder", "-");
    });
  });

  it("should call onChange with the accumulated code as digits are typed.", () => {
    const onChange = jest.fn();
    const { screen } = setup(
      <VerificationCodeInput length={3} onChange={onChange} />,
    );

    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "1" } });
    expect(onChange).toHaveBeenLastCalledWith("1");

    fireEvent.change(inputs[1], { target: { value: "2" } });
    expect(onChange).toHaveBeenLastCalledWith("12");
  });

  it("should call onChange with the complete code when digits are typed.", () => {
    const onChange = jest.fn();
    const { screen } = setup(
      <VerificationCodeInput length={3} onChange={onChange} />,
    );

    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "1" } });
    fireEvent.change(inputs[1], { target: { value: "2" } });
    fireEvent.change(inputs[2], { target: { value: "3" } });

    expect(onChange).toHaveBeenLastCalledWith("123");
  });

  it("should ignore non-numeric input for the default number type.", () => {
    const onChange = jest.fn();
    const { screen } = setup(
      <VerificationCodeInput length={3} onChange={onChange} />,
    );

    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "a" } });

    expect(onChange).not.toHaveBeenCalled();
    expect(inputs[0]).toHaveValue("");
  });

  it("should accept letters and digits when type is alphanumeric.", () => {
    const onChange = jest.fn();
    const { screen } = setup(
      <VerificationCodeInput
        length={3}
        type="alphanumeric"
        onChange={onChange}
      />,
    );

    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "A" } });

    expect(onChange).toHaveBeenCalledWith("A");
  });

  it("should call onChange and onCompleted when a full code is pasted.", () => {
    const onChange = jest.fn();
    const onCompleted = jest.fn();
    const { screen } = setup(
      <VerificationCodeInput
        length={4}
        onChange={onChange}
        onCompleted={onCompleted}
      />,
    );

    const inputs = screen.getAllByRole("textbox");
    fireEvent.paste(inputs[0], {
      clipboardData: { getData: () => "1234" },
    });

    expect(onChange).toHaveBeenCalledWith("1234");
    expect(onCompleted).toHaveBeenCalledWith("1234");
  });

  it("should call onChange without onCompleted when a partial code is pasted.", () => {
    const onChange = jest.fn();
    const onCompleted = jest.fn();
    const { screen } = setup(
      <VerificationCodeInput
        length={4}
        onChange={onChange}
        onCompleted={onCompleted}
      />,
    );

    const inputs = screen.getAllByRole("textbox");
    fireEvent.paste(inputs[0], {
      clipboardData: { getData: () => "12" },
    });

    expect(onChange).toHaveBeenCalledWith("12");
    expect(onCompleted).not.toHaveBeenCalled();
  });

  it("should ignore paste when the pasted content fails validation.", () => {
    const onChange = jest.fn();
    const { screen } = setup(
      <VerificationCodeInput length={4} onChange={onChange} />,
    );

    const inputs = screen.getAllByRole("textbox");
    fireEvent.paste(inputs[0], {
      clipboardData: { getData: () => "abcd" },
    });

    expect(onChange).not.toHaveBeenCalled();
  });

  it("should clear the focused input's value when Backspace is pressed.", () => {
    const onChange = jest.fn();
    const { screen } = setup(
      <VerificationCodeInput length={3} value="12" onChange={onChange} />,
    );

    const inputs = screen.getAllByRole("textbox");
    fireEvent.focus(inputs[1]);
    fireEvent.keyDown(inputs[1], { key: "Backspace" });

    expect(onChange).toHaveBeenCalledWith("1");
    expect(inputs[1]).toHaveValue("");
  });
});
