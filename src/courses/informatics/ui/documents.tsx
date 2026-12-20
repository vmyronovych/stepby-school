import {
  ContentSlot,
  type DocumentContentRenderer,
} from '../../../components/document';
import { KeyboardEngine, KeyboardProjector } from '../tools/keyboard';
import { WindowsEngine, WindowsProjector } from '../tools/windows';
import { PaintWorkshop } from '../tools/paint';
import { paintTopic } from '../course';
import type { InfoDocumentSection } from '../documents';
import { SampleLessonNotes } from './SampleLessonNotes';

export const informaticsDocumentContent: DocumentContentRenderer = ({
  topic,
  section,
  sub,
  links,
}) => {
  if (topic.doc === paintTopic.doc)
    return (
      <PaintWorkshop
        preset={sub}
        href={(name) => links.hrefTopic(topic, name)}
      />
    );
  if (topic.doc?.endsWith('-keyboard'))
    return (
      <ContentSlot html={section.html} selector=".inf-mount">
        <KeyboardProjector
          controller={KeyboardEngine}
          preset={sub}
          onPresetChange={(preset) =>
            location.replace(links.hrefTopic(topic, preset))
          }
        />
      </ContentSlot>
    );
  if (topic.doc?.endsWith('-windows'))
    return (
      <ContentSlot html={section.html} selector=".inf-mount">
        <WindowsProjector
          controller={WindowsEngine}
          sub={sub}
          onPresetChange={(preset) =>
            location.replace(links.hrefTopic(topic, preset))
          }
        />
      </ContentSlot>
    );
  const { samples }: InfoDocumentSection = section;
  if (samples?.size)
    return <SampleLessonNotes html={section.html} samples={samples} />;
  return undefined;
};
