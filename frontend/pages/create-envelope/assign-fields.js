import React, { useState, useEffect } from "react";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useSelector, useDispatch } from "react-redux";
import { openModal } from "../../redux/actions/common";
import { fetchDraft } from "../../redux/actions/sign";
import {
  resetCreate,
  setInfo,
  setEnvelopeName as setEnvelopeNameAction,
  setIsEnvelope,
} from "../../redux/actions/create";
import { MODAL_TYPE } from "../../constants/constants";

import Head from "../../components/head";
import Modal from "../../containers/Modal";
import Toast from "../../containers/Toast";

import CoverDownloadApp from "../../containers/CoverDownloadApp";
import Menu from "../../containers/MenuCreate";
import Assignes from "../../containers/EditAssignes";
import Signs from "../../containers/EditSign";
import Attachments from "../../containers/EditAttachments";
import PdfThumbnail from "../../containers/PdfThumbnail";
import SwitchFile from "../../containers/SwitchFile";
import Pdf from "../../components/Pdf";
import SidePanel from "../../components/SidePanel";

import { PageWrapper } from "../../global/styled";
import { useLicenseHook } from "../../helpers/license";
import { LICENSE_TYPE } from "../../constants/licenseTypes";
import {
  WrapperFull,
  WrapperLeft,
  WrapperRight,
  ToggleWrapper,
} from "../../global/styledCreate";

const DocumentDetails = () => {
  const Router = useRouter();

  const [isInit, setIsInit] = useState(true);
  const { fileUrl, assignes, envelopeName } = useSelector(
    (state) => state.create,
  );
  const { isRenderDone } = useSelector((state) => state.pdf);

  const dispatch = useDispatch();

  const setEnvelopeName = (data) => dispatch(setEnvelopeNameAction(data));

  const envelopeId = Router.query.envelopeId;
  const isEnvelopeLicensed = useLicenseHook(LICENSE_TYPE.ENVELOPE);

  useEffect(() => {
    dispatch(setIsEnvelope(true));
    return () => {
      dispatch(resetCreate());
      dispatch(
        setInfo({
          references: [],
          completedReferences: [],
          msgRequestReceivers: [],
          msgCompletedReceivers: [],
          message: null,
          completedMessage: null,
        }),
      );
    };
  }, [dispatch]);

  useEffect(() => {
    const envelopeId = Router.query.envelopeId;

    if (!envelopeId && (!assignes || assignes.length < 1)) {
      if (typeof window !== "undefined") {
        Router.push("/tasks");
      }
    }
  }, [assignes, Router]);

  useEffect(() => {
    const envelopeId = Router.query.envelopeId;

    if (envelopeId) {
      // NOTE: draft
      dispatch(fetchDraft({ envelope_id: envelopeId }));
    }
  }, [dispatch, Router]);

  useEffect(() => {
    const isGuide = localStorage.getItem("hide_hotkeys_guide");

    if (
      isInit &&
      isRenderDone &&
      (!isGuide || typeof isGuide === "undefined")
    ) {
      setIsInit(false);
      dispatch(openModal({ modalType: MODAL_TYPE.notifyHotkeys }));
    }
  }, [isRenderDone, dispatch, isInit]);

  if (!envelopeId && !isEnvelopeLicensed) {
    return <></>;
  }

  return (
    <PageWrapper backcolor="#EEEFF3">
      <Head page="createDetails" />
      <Modal />
      <Toast />

      <CoverDownloadApp>
        <Menu page="details-c-n-i" isDisabled={!isRenderDone} />
        <WrapperFull>
          <WrapperLeft isDisabled={!isRenderDone}>
            <Assignes />
            <Signs />
            <Attachments />
          </WrapperLeft>
          <WrapperRight>
            <Pdf fileUrl={fileUrl} />
            <ToggleWrapper>
              <SidePanel type="envelope">
                <SwitchFile
                  setEnvelopeName={setEnvelopeName}
                  envelopeName={envelopeName}
                  isInAssignFieldsPhase
                />
              </SidePanel>
              <PdfThumbnail />
            </ToggleWrapper>
          </WrapperRight>
        </WrapperFull>
      </CoverDownloadApp>
    </PageWrapper>
  );
};

export const getServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale, [
      "common",
      "meta",
      "modal",
      "toast",
      "create",
    ])),
  },
});

export default DocumentDetails;
