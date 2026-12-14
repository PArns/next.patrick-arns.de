import Desktop from "@/components/os/desktop";
import DesktopWindow from "@/components/os/window";
import { GetBackgroundImages } from "@/data-provider/contentful/provider/background-image-provider";
import { GetSocialMediaLinks } from "@/data-provider/contentful/provider/social-media-link-provider";
import PageBaseConfiguration, {
  RegisteredDesktopWindows,
  SlotProps,
} from "@/configuration";
import RootLayout from "@/components/layout/root-layout";
import { isValidLocale } from "@/helper/localization";
import { notFound } from "next/navigation";

export { generateMetadata } from "@/components/layout/root-layout";

export default async function AppLayout(
  props: SlotProps & { params: Promise<{ lng: string }> },
) {
  const params = await props.params;
  // Without this, any first path segment renders a full page under its own
  // canonical URL, e.g. /xx/welcome.
  if (!isValidLocale(params.lng)) notFound();

  const config = PageBaseConfiguration();
  const backgroundImages = await GetBackgroundImages();
  const socialMediaLinks = await GetSocialMediaLinks();
  const desktopWindows = await RegisteredDesktopWindows(params.lng);

  return (
    <RootLayout language={params.lng}>
      <Desktop
        backgroundImages={backgroundImages}
        socialMediaLinks={socialMediaLinks}
        desktopWindows={desktopWindows}
        pageName={config.title}
        locale={params.lng}
      >
        {desktopWindows.map((win) => (
          <DesktopWindow
            key={win.key}
            width={win.width}
            height={win.height}
            maxWidth={win.maxWidth}
            route={win.route}
            title={win.title}
            icon={win.icon}
            isInitiallyOpen={win.isInitiallyOpen}
            id={win.key}
          >
            {props[win.key as keyof SlotProps]}
          </DesktopWindow>
        ))}
      </Desktop>
    </RootLayout>
  );
}
