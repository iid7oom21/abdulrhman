import { useEffect, useRef, useState, type RefObject } from 'react';
import cues from '../data/studio-film-captions.json';

type Language = 'ar' | 'en';
type Choice = Language | 'off';
const languages: Language[] = ['ar', 'en'];
const names = { ar: 'العربية', en: 'English' };

interface Props {
  videoRef: RefObject<HTMLVideoElement | null>;
  source: string;
  language: Language;
  time: number;
}

export function FilmCaptions({ videoRef, source, language, time }: Props) {
  const [choice, setChoice] = useState<Choice>(language);
  const [native, setNative] = useState(false);
  const previousLanguage = useRef(language);

  useEffect(() => {
    if (previousLanguage.current !== language) {
      previousLanguage.current = language;
      setChoice((current) => (current === 'off' ? 'off' : language));
    }
  }, [language]);

  useEffect(() => {
    const video = videoRef.current;
    if (
      !video ||
      typeof video.addTextTrack !== 'function' ||
      typeof VTTCue !== 'function'
    ) {
      setNative(false);
      return;
    }
    // Reuse this element’s native tracks after React effects replay or the selected language changes.
    // Each new ratio has its own video element and the same verified 24-second audio mix.
    const tracks = languages.map((lang) => {
      const existing = Array.from(video.textTracks).find(
        (track) =>
          track.kind === 'captions' &&
          track.language === lang &&
          track.label === names[lang]
      );
      const track =
        existing ?? video.addTextTrack('captions', names[lang], lang);
      if (!existing) {
        for (const cue of cues)
          track.addCue(new VTTCue(cue.start, cue.end, cue[lang]));
      }
      track.mode = choice === lang ? 'showing' : 'disabled';
      return track;
    });
    setNative(true);
    const syncNativeChoice = () => {
      const active = tracks.findIndex((track) => track.mode === 'showing');
      setChoice(active < 0 ? 'off' : languages[active]);
    };
    video.textTracks.addEventListener('change', syncNativeChoice);
    return () =>
      video.textTracks.removeEventListener('change', syncNativeChoice);
  }, [videoRef, source, choice]);

  const current = cues.find((cue) => time >= cue.start && time < cue.end);
  return (
    <div className="studio-captions">
      <label>
        <span>{language === 'ar' ? 'وصف الصوت' : 'Sound captions'}</span>
        <select
          value={choice}
          onChange={(event) => {
            const next = event.target.value;
            if (next === 'ar' || next === 'en' || next === 'off')
              setChoice(next);
          }}
        >
          <option value="ar" lang="ar">
            العربية
          </option>
          <option value="en" lang="en">
            English
          </option>
          <option value="off">{language === 'ar' ? 'إيقاف' : 'Off'}</option>
        </select>
      </label>
      {!native && choice !== 'off' && current && (
        <p lang={choice} dir={choice === 'ar' ? 'rtl' : 'ltr'}>
          {current[choice]}
        </p>
      )}
    </div>
  );
}
