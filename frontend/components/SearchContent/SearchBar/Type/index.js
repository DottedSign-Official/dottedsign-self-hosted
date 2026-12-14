import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { setConditions as setConditionsAction } from "../../../../redux/actions/search";
import { useLicenseHook } from "../../../../helpers/license";
import { LICENSE_TYPE } from "../../../../constants/licenseTypes";
import Select from "../../../../containers/Select";
import tabObjs from "./data";
import { Wrapper } from "./styled";

const SearchTabs = ({ type }) => {
  const { currentTab } = useSelector((state) => state.search);
  const dispatch = useDispatch();
  const setConditions = (data) => dispatch(setConditionsAction(data));
  const isEnvelope = useLicenseHook(LICENSE_TYPE.ENVELOPE);

  const onTabChange = (tab) => {
    setConditions({ currentTab: tab.key });
  };

  const tabs = tabObjs[type].filter((obj) => !obj.licenseType || isEnvelope);

  return (
    <Wrapper>
      <Select
        activeItem={tabs.find((obj) => obj.key === currentTab)}
        items={tabs}
        indexKey="key"
        indexText="text"
        onSelectEvent={onTabChange}
        isFlat
      />
    </Wrapper>
  );
};

export default SearchTabs;
