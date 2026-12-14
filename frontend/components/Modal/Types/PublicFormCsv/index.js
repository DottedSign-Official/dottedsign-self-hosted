import React, { useState, useEffect } from "react";
import { useTranslation } from "next-i18next";
import { useSelector, useDispatch } from "react-redux";
import { getPublicFormCsv as getPublicFormCsvAction } from "../../../../redux/actions/publicForm";
import Icon from "../../../Icon";
import Button from "../../../Button";
import SelectMulti from "../../../../containers/SelectMulti";
import {
  Wrapper,
  Close,
  Title,
  Body,
  Content,
  Panel,
} from "../../../../global/styledModal";
import { DividerBtn } from "../../../../global/styled";
import { WrapperContent, Text, Selector, List, Item } from "./styled";

const PublicFormCsv = ({ onModalClose, data }) => {
  const { form_id, title, zone, searchKeys } = data;

  const { t } = useTranslation(["modal", "settings"]);

  const [options, setOptions] = useState([]);
  const [actives, setActives] = useState([]);
  const { isLoading } = useSelector((state) => state.publicForm);
  const dispatch = useDispatch();
  const getPublicFormCsv = (data) => dispatch(getPublicFormCsvAction(data));

  useEffect(() => {
    if (!searchKeys) {
      return;
    }

    const keys = searchKeys.filter(
      (key, idx) => searchKeys.indexOf(key) === idx,
    );

    setOptions(keys);
  }, [searchKeys]);

  const onUpdate = (operation, key) => {
    setActives((prevActives) =>
      operation === "add"
        ? [...prevActives, key]
        : prevActives.filter((active) => active !== key),
    );
  };

  const onConfirm = () => {
    getPublicFormCsv({
      form_id,
      title,
      zone,
      search_keys: actives,
    });
    onModalClose();
  };

  return (
    <Wrapper width="470px">
      <Close onClick={onModalClose}>
        <Icon type="cancel" />
      </Close>

      <Title>{t("settings:export_csv")}</Title>
      <Body>
        <Content>
          <WrapperContent>
            <Text>{t("settings:export_csv")}</Text>
            <Selector>
              <SelectMulti
                options={options}
                optionsActive={actives}
                placeholder={t("modal_public_form_csv_search_key")}
                onUpdate={onUpdate}
              />
            </Selector>

            <List>
              {actives.map((active) => (
                <Item key={active}>{active}</Item>
              ))}
            </List>
          </WrapperContent>
        </Content>
      </Body>

      <Panel>
        <Button
          type={isLoading ? "disabled" : "cancel"}
          handleEvent={isLoading ? null : onModalClose}
        >
          {t("btn_cancel")}
        </Button>
        <DividerBtn />
        <Button
          type={isLoading ? "disabled" : "dottedsignFlex"}
          handleEvent={isLoading ? null : onConfirm}
        >
          {t("btn_confirm")}
        </Button>
      </Panel>
    </Wrapper>
  );
};

export default PublicFormCsv;
