import React from "react";
import Icon from "../Icon";
import {
  FloatMenu,
  FloatMenuItem,
  IconWrapper,
  FloatMenuWrapper,
} from "./styled";

const DropdownMenu = (
  { isOpen, onOpen, onClose, onDropdownBlur, children },
  ref,
) => {
  return (
    <FloatMenuWrapper tabIndex="-1" ref={ref} onBlur={() => onDropdownBlur()}>
      <IconWrapper onClick={isOpen ? onClose : onOpen}>
        <Icon type="moreHorizontal" size="20px" />
      </IconWrapper>
      <FloatMenu isVisible={isOpen} isAlignRight>
        {children}
      </FloatMenu>
    </FloatMenuWrapper>
  );
};

const ForwardComponent = React.forwardRef(DropdownMenu);

ForwardComponent.defaultProps = {
  isOpen: true,
  isWithInMenu: false,
  onOpen: () => null,
  onClose: () => null,
  onDropdownBlur: () => null,
  children: [],
};

export { FloatMenuItem };

export default ForwardComponent;
