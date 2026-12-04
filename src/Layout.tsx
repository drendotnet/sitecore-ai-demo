import {
  AppPlaceholder,
  DesignLibraryApp,
  type AppPlaceholderProps,
  type Page,
} from '@sitecore-content-sdk/nextjs';
import type { ReactNode } from 'react';
import SitecoreHead from 'src/SitecoreHead';
import DemoHeader from 'components/demo/DemoHeader';
import DemoFooter from 'components/demo/DemoFooter';
import IconPropertiesCarousel from 'components/IconPropertiesCarousel';
import componentMap from '.sitecore/component-map';

const renderMainPlaceholder: NonNullable<AppPlaceholderProps['render']> = (components, renderings) => {
  const result: ReactNode[] = [];

  for (let index = 0; index < components.length; ) {
    let end = index;

    while (end < components.length && renderings[end]?.componentName === 'IconPropertiesCard') {
      end++;
    }

    if (end - index > 4) {
      result.push(
        <IconPropertiesCarousel key={renderings[index].uid || `icon-cards-${index}`}>
          {components.slice(index, end)}
        </IconPropertiesCarousel>
      );
    } else {
      result.push(...components.slice(index, Math.max(end, index + 1)));
    }

    index = Math.max(end, index + 1);
  }

  return result;
};

export default function Layout({ page }: { page: Page }) {
  const { route } = page.layout.sitecore;
  const backgroundStageField = route?.fields?.['Enable Background Stage'];
  const isBackgroundStageEnabled =
    backgroundStageField !== undefined &&
    !Array.isArray(backgroundStageField) &&
    'value' in backgroundStageField &&
    backgroundStageField.value === true;

  return (
    <>
      <SitecoreHead page={page} />
      <div
        className={`${page.mode.isEditing ? 'editing-mode' : 'prod-mode'}${
          isBackgroundStageEnabled ? ' has-background-stage' : ''
        }`}
      >
        {page.mode.isDesignLibrary ? (
          route && (
            <DesignLibraryApp
              page={page}
              rendering={route}
              componentMap={componentMap}
              loadServerImportMap={() => import('.sitecore/import-map.server')}
            />
          )
        ) : (
          <>
            <div id="header">
              <DemoHeader />
            </div>
            <main id="content">
              {route && (
                <AppPlaceholder
                  page={page}
                  componentMap={componentMap}
                  name="headless-main"
                  rendering={route}
                  render={page.mode.isEditing ? undefined : renderMainPlaceholder}
                />
              )}
            </main>
            <DemoFooter />
          </>
        )}
      </div>
    </>
  );
}