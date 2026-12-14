import React from "react";
import { LineSeparator } from "../styled";

const Separator = ({ text }) => {
  return (
    <LineSeparator>
      <hr />
      <span>{text}</span>
      <hr />
    </LineSeparator>
  );
};

export default Separator;
