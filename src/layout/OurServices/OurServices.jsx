import OurServicesClient from "./OurServicesClient";
import {
  DEFAULT_SECTION_HEADER,
  getServicesList,
  getServicesSectionConfig,
} from "./services/ourServicesService";

export default async function OurServices() {
  let services = [];
  let sectionHeader = DEFAULT_SECTION_HEADER;

  try {
    const [servicesData, configData] = await Promise.all([
      getServicesList(),
      getServicesSectionConfig(),
    ]);

    if (Array.isArray(servicesData) && servicesData.length > 0) {
      services = servicesData;
    }

    if (
      configData?.sectionSubtitle ||
      configData?.sectionTitle ||
      configData?.sectionDescription ||
      configData?.sectionButton1Text ||
      configData?.sectionButton1Url ||
      configData?.sectionButton2Text ||
      configData?.sectionButton2Url
    ) {
      sectionHeader = {
        sectionSubtitle:
          configData.sectionSubtitle ?? DEFAULT_SECTION_HEADER.sectionSubtitle,
        sectionTitle: configData.sectionTitle ?? DEFAULT_SECTION_HEADER.sectionTitle,
        sectionDescription:
          configData.sectionDescription ?? DEFAULT_SECTION_HEADER.sectionDescription,
        sectionButton1Text:
          configData.sectionButton1Text ?? DEFAULT_SECTION_HEADER.sectionButton1Text,
        sectionButton1Url:
          configData.sectionButton1Url ?? DEFAULT_SECTION_HEADER.sectionButton1Url,
        sectionButton2Text:
          configData.sectionButton2Text ?? DEFAULT_SECTION_HEADER.sectionButton2Text,
        sectionButton2Url:
          configData.sectionButton2Url ?? DEFAULT_SECTION_HEADER.sectionButton2Url,
      };
    }
  } catch (err) {
    console.error("Failed to load services:", err);
  }

  return (
    <OurServicesClient services={services} sectionHeader={sectionHeader} />
  );
}
