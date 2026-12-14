import styled from "styled-components";
import { gbColor } from "../../../../global/styled";

export const WrapperContent = styled.div`
  width: 100%;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  padding: 15px 15px 180px;
`;

export const Text = styled.p`
  width: 100%;
  padding: 10px 0;
  font-size: 14px;
  font-weight: 400;
  color: black;
  text-align: left;
  margin-bottom: 10px;
`;

export const Selector = styled.div`
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
`;

export const List = styled.div`
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  align-items: center;
`;

export const Item = styled.div`
  max-width: 180px;
  padding: 5px 8px;
  border-radius: 6px;
  font-size: 12px;
  margin: 8px 8px 8px 0;
  cursor: inherit;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 12px;
  font-weight: 500;
  background-color: ${gbColor.black12};
  color: ${gbColor.black87};
`;
