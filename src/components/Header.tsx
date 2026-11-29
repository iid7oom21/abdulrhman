import { useEffect, useRef } from 'react';
import { ArrowUpRight, Code2, Globe, SlidersHorizontal } from 'lucide-react';
import { RAVEN_HOME_URL } from '../data/ravenAssets';
import type { ModelType } from '../types';

type StudioTab = 'studio' | 'storyboard' | 'pexafy' | 'code';
interface HeaderProps {
  currentTab: StudioTab;
  setCurrentTab: (tab: StudioTab) => void;
  activeModel: ModelType;
  setActiveModel: (model: ModelType) => void;
  lang: 'en' | 'ar';
  setLang: (lang: 'en' | 'ar') => void;
}

const tabs = [
  { id: 'studio', ar: 'المشروع', en: 'Project' },
  { id: 'storyboard', ar: 'لوحة المشاهد', en: 'Storyboard' },
  { id: 'pexafy', ar: 'مكتبة الصور', en: 'Scene library' },
] as const;

export function Header({ currentTab, setCurrentTab, activeModel, setActiveModel, lang, setLang }: HeaderProps) {
  const isAr = lang === 'ar';
  const tools = useRef<HTMLDetailsElement>(null);
  const disclosure = useRef<HTMLElement>(null);

  useEffect(() => {
    function closeOnPointer(event: PointerEvent) {
      if (tools.current?.open && event.target instanceof Node && !tools.current.contains(event.target)) {
        tools.current.open = false;
      }
    }
    document.addEventListener('pointerdown', closeOnPointer);
    return () => document.removeEventListener('pointerdown', closeOnPointer);
  }, []);

  return (
    <header className="studio-head">
      <a href="#studio-main" className="studio-skip">{isAr ? 'انتقل إلى مساحة العمل' : 'Skip to workspace'}</a>
      <div className="studio-mast">
        <div className="studio-width studio-mast-inner">
          <a href={`${RAVEN_HOME_URL}${isAr ? '' : '?lang=en'}`} className="studio-brand" aria-label={isAr ? 'دخول أرشيف RAVEN' : 'Open RAVEN Archive'}>
            <span className="studio-wordmark" lang="en" dir="ltr">RAVEN</span>
            <span className="studio-archive">{isAr ? 'الأرشيف' : 'Archive'} <ArrowUpRight size={13} /></span>
          </a>
          <div className="studio-tools">
            <button type="button" className="studio-tool" onClick={() => setLang(isAr ? 'en' : 'ar')} lang={isAr ? 'en' : 'ar'}>
              <Globe size={15} /><span>{isAr ? 'English' : 'عربي'}</span>
            </button>
            <details ref={tools} className="studio-more" onKeyDown={e => {
              if (e.key === 'Escape' && tools.current?.open) {
                tools.current.open = false;
                disclosure.current?.focus();
              }
            }}>
              <summary ref={disclosure} className="studio-tool">
                <SlidersHorizontal size={16} /><span>{isAr ? 'الإعدادات' : 'Settings'}</span>
              </summary>
              <div className="studio-popover">
                <label>
                  <span>{isAr ? 'النموذج:' : 'Model:'}</span>
                  <select aria-label={isAr ? 'النموذج' : 'Model'} value={activeModel} onChange={e => setActiveModel(e.target.value as ModelType)}>
                    <option value="raven">Runway Raven (v1)</option>
                    <option value="aleph2">Aleph 2 (Video-to-Video)</option>
                    <option value="veo3.1">Google Veo 3.1 (HQ)</option>
                    <option value="gen-3-alpha">Gen-3 Alpha Director</option>
                  </select>
                </label>
                <button type="button" aria-current={currentTab === 'code' ? 'page' : undefined} title={isAr ? 'عرض كود الطلب' : 'View API Request Snippet'} onClick={() => {
                  setCurrentTab('code');
                  if (tools.current) tools.current.open = false;
                  disclosure.current?.focus();
                }}><Code2 size={16} />{isAr ? 'أكواد الـ API' : 'API Playground'}</button>
              </div>
            </details>
          </div>
        </div>
      </div>
      <div className="studio-width studio-desk-head">
        <div>
          <h1>{isAr && 'استوديو '}<bdi className="studio-title-mark" lang="en">RAVEN</bdi>{!isAr && ' Studio'}</h1>
          <p>{isAr ? 'المشاهد والفيلم ومسودات الإنتاج' : 'Scenes, film and production drafts'}</p>
        </div>
        <nav aria-label={isAr ? 'مساحات الاستوديو' : 'Studio workspaces'} className="studio-tabs">
          {tabs.map(tab => <button type="button" key={tab.id} aria-current={currentTab === tab.id ? 'page' : undefined} onClick={() => setCurrentTab(tab.id)}>
            {tab[lang]}
          </button>)}
        </nav>
      </div>
    </header>
  );
}
