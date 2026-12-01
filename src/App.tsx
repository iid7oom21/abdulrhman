import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Sparkles,
  Camera,
  Clock,
  Sliders,
  Plus,
  Trash2,
  Check,
  Layers,
  Wand2,
  RotateCcw,
  FileDown,
  FileJson,
} from 'lucide-react';
import {boardList,loadBoard,saveBoard,boardReturn,serializeCoastalBoard} from './data/namedBoards';
import { CoastalStill, CoastalFraming } from './components/CoastalShot';
import { CoastalBoardImport } from './components/CoastalBoardImport';
import { CopyButton } from './components/CopyButton';
import { createSessionProject, readSessionDraft, serializeSessionDraft, SESSION_FILE_LIMIT } from './utils/sessionDraftFile';
import { Header } from './components/Header';
import {readMontageQuery, montageScenes, localizeMontageScenes, returnToEdit} from './data/afterShowMontage';
import { StudioPreview, type PreviewCue } from './components/StudioPreview';
import { RavenSceneLibrary } from './components/RavenSceneLibrary';
import { projectStoryboard, RAVEN_PROJECTS, RAVEN_SCENES, type RavenScene } from './data/ravenAssets';
import {
  clearStudioDraft,
  isSameDraft,
  loadStudioDraft,
  saveStudioDraft,
  type StudioSettingsDraft,
} from './utils/studioDraftStorage';
import {
  triggerBlobDownload,
  downloadStoryboardJson,
  downloadStoryboardPdf,
} from './utils/storyboardExport';
import {
  AspectRatio,
  CameraMotion,
  ModelType,
  StoryboardScene,
  VideoProject,
} from './types';

const CAMERA_MOTIONS: { value: CameraMotion; labelEn: string; labelAr: string }[] = [
  { value: 'drone-aerial', labelEn: 'Drone Aerial', labelAr: 'تصوير جوي (درون)' },
  { value: 'dolly-zoom', labelEn: 'Dolly Zoom', labelAr: 'دولي زووم سينمائي' },
  { value: 'fpv-orbit', labelEn: 'FPV Orbit', labelAr: 'مدار FPV سريع' },
  { value: 'pan-right', labelEn: 'Pan Right', labelAr: 'تحريك لليمين' },
  { value: 'pan-left', labelEn: 'Pan Left', labelAr: 'تحريك لليسار' },
  { value: 'tilt-up', labelEn: 'Tilt Up', labelAr: 'إمالة للأعلى' },
  { value: 'tilt-down', labelEn: 'Tilt Down', labelAr: 'إمالة للأسفل' },
  { value: 'static-tripod', labelEn: 'Static Tripod', labelAr: 'كاميرا ثابتة' },
];

const ASPECT_RATIOS: AspectRatio[] = ['16:9', '9:16', '21:9', '1:1', '4:3'];

const DEFAULT_STUDIO_DRAFT: StudioSettingsDraft = {
  promptText: RAVEN_PROJECTS[0].promptText,
  negativePrompt: RAVEN_PROJECTS[0].negativePrompt || '',
  cameraMotion: RAVEN_PROJECTS[0].camera.motion,
  duration: RAVEN_PROJECTS[0].duration,
  aspectRatio: RAVEN_PROJECTS[0].aspectRatio,
  cameraSpeed: RAVEN_PROJECTS[0].camera.speed,
  activeModel: RAVEN_PROJECTS[0].model,
};

export const App: React.FC = () => {
  const [initialDraftState] = useState(() => loadStudioDraft(DEFAULT_STUDIO_DRAFT));
  const [requestedBoard] = useState(()=>new URLSearchParams(location.search).get('nightBoard'));
  const [namedBoard,setNamedBoard] = useState(()=>loadBoard(requestedBoard));
  const [boardNames, setBoardNames] = useState(boardList);
  const [saveFailed,setSaveFailed] = useState(false);
  const [montage] = useState(() => readMontageQuery(window.location.search));
  const [montageAccepted, setMontageAccepted] = useState(false);
  const [currentTab, setCurrentTab] = useState<'studio' | 'storyboard' | 'pexafy' | 'code'>((requestedBoard || montage || new URLSearchParams(location.search).get('tab')==='storyboard') ? 'storyboard' : 'studio');
  const [activeModel, setActiveModel] = useState<ModelType>(initialDraftState.draft.activeModel);
  const [lang, setLang] = useState<'en' | 'ar'>(() => new URLSearchParams(window.location.search).get('lang') === 'en' ? 'en' : 'ar');

  const [projects, setProjects] = useState<VideoProject[]>(RAVEN_PROJECTS);
  const [backedUp, setBackedUp] = useState<Set<string>>(() => new Set());
  const [fileMessage, setFileMessage] = useState<'invalid' | 'size' | 'imported' | 'download' | 'failed' | null>(null);
  const draftFile = useRef<HTMLInputElement>(null);
  const [selectedProject, setSelectedProject] = useState<VideoProject>(RAVEN_PROJECTS[0]);
  const [promptText, setPromptText] = useState<string>(initialDraftState.draft.promptText);
  const [negativePrompt, setNegativePrompt] = useState<string>(initialDraftState.draft.negativePrompt);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(initialDraftState.draft.aspectRatio);
  const [duration, setDuration] = useState<number>(initialDraftState.draft.duration);
  const [cameraMotion, setCameraMotion] = useState<CameraMotion>(initialDraftState.draft.cameraMotion);
  const [cameraSpeed, setCameraSpeed] = useState<number>(initialDraftState.draft.cameraSpeed);
  const [hasSavedDraft, setHasSavedDraft] = useState<boolean>(initialDraftState.restored);

  const lastPersistedDraftRef = useRef<StudioSettingsDraft>(initialDraftState.draft);

  const [storyboard, setStoryboard] = useState<StoryboardScene[]>(() => namedBoard?.board.scenes ?? projectStoryboard(lang));
  const [newSceneTitle, setNewSceneTitle] = useState('');
  const [newScenePrompt, setNewScenePrompt] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [exportedFormat, setExportedFormat] = useState<'json' | 'pdf' | null>(null);
  const [coastalExportError, setCoastalExportError] = useState<'size' | 'invalid' | null>(null);
  const [omittedThumbnails, setOmittedThumbnails] = useState(false);
  const exportTimerRef = useRef<number | null>(null);

  const isAr = lang === 'ar';
  const [previewCue, setPreviewCue] = useState<PreviewCue | null>(null);
  const previewFocusRequested = useRef(false);
  const [draftThumbnail, setDraftThumbnail] = useState(RAVEN_SCENES[0].preview);

  useEffect(() => {
    if (currentTab === 'studio' && previewFocusRequested.current) {
      previewFocusRequested.current = false;
      document.getElementById('project-preview')?.focus();
    }
  }, [currentTab, selectedProject, previewCue]);

  const currentDraft: StudioSettingsDraft = {
    promptText,
    negativePrompt,
    cameraMotion,
    duration,
    aspectRatio,
    cameraSpeed,
    activeModel,
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  useEffect(() => {
    const nextDraft: StudioSettingsDraft = {
      promptText,
      negativePrompt,
      cameraMotion,
      duration,
      aspectRatio,
      cameraSpeed,
      activeModel,
    };
    if (isSameDraft(nextDraft, lastPersistedDraftRef.current)) {
      return;
    }
    const saved = saveStudioDraft(nextDraft);
    lastPersistedDraftRef.current = nextDraft;
    if (saved) setHasSavedDraft(true);
  }, [promptText, negativePrompt, cameraMotion, duration, aspectRatio, cameraSpeed, activeModel]);

  const handleResetDraft = () => {
    clearStudioDraft();
    lastPersistedDraftRef.current = DEFAULT_STUDIO_DRAFT;
    setHasSavedDraft(false);
    setPromptText(DEFAULT_STUDIO_DRAFT.promptText);
    setNegativePrompt(DEFAULT_STUDIO_DRAFT.negativePrompt);
    setCameraMotion(DEFAULT_STUDIO_DRAFT.cameraMotion);
    setDuration(DEFAULT_STUDIO_DRAFT.duration);
    setAspectRatio(DEFAULT_STUDIO_DRAFT.aspectRatio);
    setCameraSpeed(DEFAULT_STUDIO_DRAFT.cameraSpeed);
    setActiveModel(DEFAULT_STUDIO_DRAFT.activeModel);
  };

  const selectProject = (project: VideoProject) => {
    setSelectedProject(project);
    setPromptText(project.promptText);
    setNegativePrompt(project.negativePrompt || '');
    setAspectRatio(project.aspectRatio);
    setDuration(project.duration);
    setCameraMotion(project.camera.motion);
    setCameraSpeed(project.camera.speed);
    setActiveModel(project.model);
    setDraftThumbnail(project.thumbnailUrl);
  };

  const handleAddDraft = () => {
    if (!promptText.trim()) return;
    const newProj = createSessionProject(currentDraft, draftThumbnail);
    previewFocusRequested.current = true;
    setFileMessage(null);
    setProjects(current => [newProj, ...current]);
    setSelectedProject(newProj);
  };

  const hasUnexported = projects.some(project => project.status === 'idle' && !backedUp.has(project.id));
  useEffect(() => {
    if (!hasUnexported) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnexported]);

  async function importSession(file?: File) {
    if (!file) return;
    if (file.size > SESSION_FILE_LIMIT) { setFileMessage('size'); return; }
    try {
      const incoming = readSessionDraft(await file.text());
      if (!incoming) { setFileMessage('invalid'); return; }
      setProjects(current => [incoming, ...current]);
      setBackedUp(current => new Set(current).add(incoming.id));
      selectProject(incoming);
      setPreviewCue(null);
      previewFocusRequested.current = true;
      setFileMessage('imported');
    } catch { setFileMessage('failed'); }
  }

  function exportSession() {
    try {
      const file = new Blob([serializeSessionDraft(selectedProject)], {type: 'application/json'});
      triggerBlobDownload(file, 'raven-session-' + selectedProject.id.slice(5) + '.json');
      setBackedUp(current => new Set(current).add(selectedProject.id));
      setFileMessage('download');
    } catch { setFileMessage('failed'); }
  }

  const handleUseRavenScene = (scene: RavenScene) => {
    previewFocusRequested.current = true;
    selectProject(RAVEN_PROJECTS.find(film => film.aspectRatio === selectedProject.aspectRatio) || RAVEN_PROJECTS[0]);
    setPromptText(scene.prompt);
    setDraftThumbnail(scene.preview);
    setPreviewCue(previous => ({ time: scene.seek, requestId: (previous?.requestId || 0) + 1 }));
    setCurrentTab('studio');
  };

  function applyStudioLanguage(next: 'ar' | 'en') {
    if (montage && montage !== 'invalid' && montageAccepted && next !== lang) {
      setStoryboard(current => localizeMontageScenes(current, montage, lang, next));
    }
    if (!montageAccepted && !namedBoard && next !== lang) {
      const samples = projectStoryboard(next);
      setStoryboard(current => current.map(scene => {
        const sample = samples.find(item => item.id === scene.id);
        return sample ? { ...scene, title: sample.title, prompt: sample.prompt } : scene;
      }));
    }
    setLang(next);
  }

  const handleAddScene = () => {
    if (!newSceneTitle.trim() || !newScenePrompt.trim()) return;
    const nextScene: StoryboardScene = {
      id: `sc-${Date.now()}`,
      sceneNumber: storyboard.length + 1,
      title: newSceneTitle.trim(),
      prompt: newScenePrompt.trim(),
      duration: 5,
      camera: cameraMotion,
      thumbnail: draftThumbnail,
      transition: 'dissolve',
    };
    setStoryboard([...storyboard, nextScene]);
    setNewSceneTitle('');
    setNewScenePrompt('');
  };

  function moveScene(id: string, offset: number) {
    setStoryboard(current => {
      const from = current.findIndex(scene => scene.id === id);
      const to = from + offset;
      if (from < 0 || to < 0 || to >= current.length) return current;
      const reordered = [...current];
      [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
      return reordered.map((scene, index) => ({...scene, sceneNumber: index + 1}));
    });
    requestAnimationFrame(() => document.getElementById('shot-order-' + id)?.focus());
  }

  const handleDeleteScene = (id: string) => {
    setStoryboard(
      storyboard
        .filter((s) => s.id !== id)
        .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }))
    );
  };

  useEffect(() => {
    return () => {
      if (exportTimerRef.current !== null) {
        window.clearTimeout(exportTimerRef.current);
      }
    };
  }, []);

  const handleExportStoryboard = (format: 'json' | 'pdf') => {
    if (storyboard.length === 0) return;
    const meta = {
      model: activeModel,
      aspectRatio,
      lang,
      name:namedBoard?.board.name,
    };
    setOmittedThumbnails(false);
    setCoastalExportError(null);
    if (format === 'json') {
      if (namedBoard?.board.source.kind === 'alley') {
        const data = serializeCoastalBoard(namedBoard.board, storyboard);
        if (!data.ok) {
          setExportedFormat(null);
          setCoastalExportError(data.reason);
          return;
        }
        triggerBlobDownload(new Blob([data.json], {type:'application/json'}), 'raven-coastal-board.json');
      } else {
        downloadStoryboardJson(storyboard, meta);
      }
    } else if (montageAccepted || namedBoard) {
      const thumbnails = new Map<string, HTMLImageElement>();
      const stills = document.querySelectorAll<HTMLImageElement>('img[data-storyboard-shot]');
      for (const image of stills) {
        if (image.complete && image.naturalWidth > 0) thumbnails.set(image.dataset.storyboardShot!, image);
      }
      downloadStoryboardPdf(storyboard, meta, thumbnails);
      setOmittedThumbnails(thumbnails.size < storyboard.length);
    } else {
      downloadStoryboardPdf(storyboard, meta);
    }
    setExportedFormat(format);
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
    }
    exportTimerRef.current = window.setTimeout(() => {
      setExportedFormat(null);
      exportTimerRef.current = null;
    }, 2000);
  };

  const totalStoryboardDuration = storyboard.reduce((sum, s) => sum + s.duration, 0);

  const apiSnippet = `// Illustrative UI snippet only; this is not a verified provider API contract.
const response = await fetch('https://api.dev.runwayml.com/v1/generate/video', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
    'X-Runway-Version': '2024-11-06'
  },
  body: JSON.stringify({
    configId: '${activeModel}',
    input: {
      promptText: ${JSON.stringify(promptText)},
      aspectRatio: '${aspectRatio}',
      duration: ${duration},
      camera: {
        motion: '${cameraMotion}',
        speed: ${cameraSpeed}
      }
    }
  })
});
const result = await response.json();
console.log(result);`;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="studio-app">
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        activeModel={activeModel}
        setActiveModel={setActiveModel}
        lang={lang}
        setLang={applyStudioLanguage}
      />

      <main id="studio-main" tabIndex={-1} className="studio-width studio-workspace">
        {currentTab === 'studio' && (
          <div className="studio-project">
            {/* Integrated project film and scene navigation. */}
            <div className="studio-viewer">
              <StudioPreview project={selectedProject} isAr={isAr} cue={previewCue} onSelectProject={setSelectedProject} />

            </div>
            {/* Prompt & Controls Panel */}
            <section aria-labelledby="shot-settings-title" id="shot-settings" className="studio-inspector space-y-5" tabIndex={-1}>
              <h2 id="shot-settings-title">{isAr ? 'إعدادات اللقطة' : 'Shot settings'}</h2>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label htmlFor="studio-prompt" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    {isAr ? 'وصف المشهد السينمائي (Prompt)' : 'Cinematic Scene Prompt'}
                  </label>
                  {(hasSavedDraft || !isSameDraft(currentDraft, DEFAULT_STUDIO_DRAFT)) && (
                    <button
                      type="button"
                      onClick={handleResetDraft}
                      className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isAr ? 'إعادة تعيين المسودة' : 'Reset draft'}</span>
                    </button>
                  )}
                </div>
                <textarea
                  id="studio-prompt"
                  maxLength={20000}
                  rows={4}
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder={
                    isAr
                      ? 'صف المشهد، الإضاءة، وحركة الكاميرا بالتفصيل...'
                      : 'Describe your scene, lighting, and camera motion...'
                  }
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Prompt Presets */}
              <div>
                <div className="text-xs font-medium text-zinc-400 mb-2 flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{isAr ? 'استخدم وصف مشهد من المشروع:' : 'Use a project scene description:'}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {RAVEN_SCENES.map((scene) => (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => handleUseRavenScene(scene)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
                    >
                      {isAr ? scene.title : scene.titleEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* Camera & Format Settings */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800/80">
                <div>
                  <label htmlFor="studio-camera-motion" className="block text-xs text-zinc-400 mb-1.5 flex items-center gap-1">
                    <Camera className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{isAr ? 'حركة الكاميرا' : 'Camera Motion'}</span>
                  </label>
                  <select
                    id="studio-camera-motion"
                    value={cameraMotion}
                    onChange={(e) => setCameraMotion(e.target.value as CameraMotion)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-200"
                  >
                    {CAMERA_MOTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {isAr ? m.labelAr : m.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="studio-duration" className="block text-xs text-zinc-400 mb-1.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{isAr ? 'المدة (ثواني)' : 'Duration (sec)'}</span>
                  </label>
                  <select
                    id="studio-duration"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-200"
                  >
                    {[4, 8, 12, 16, 24].map((d) => (
                      <option key={d} value={d}>
                        {d}s
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Aspect Ratio & Speed */}
              <div className="space-y-3">
                <div>
                  <span className="block text-xs text-zinc-400 mb-1.5">
                    {isAr ? 'أبعاد الفيديو (Aspect Ratio)' : 'Aspect Ratio'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {ASPECT_RATIOS.map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        aria-pressed={aspectRatio === ratio}
                        onClick={() => setAspectRatio(ratio)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                          aspectRatio === ratio
                            ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-semibold'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-zinc-400 mb-1">
                    <span className="flex items-center gap-1">
                      <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                      {isAr ? 'سرعة الحركة' : 'Motion Speed'}
                    </span>
                    <span className="font-mono text-indigo-400">{cameraSpeed}/10</span>
                  </div>
                  <input
                    type="range"
                    aria-label={isAr ? 'سرعة الحركة' : 'Motion Speed'}
                    min={1}
                    max={10}
                    value={cameraSpeed}
                    onChange={(e) => setCameraSpeed(Number(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={!promptText.trim()}
                onClick={handleAddDraft}
                className="w-full py-3 rounded-xl studio-primary font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAr ? 'إضافة مسودة للجلسة' : 'Add session draft'}</span>
              </button>
            </section>
              {/* Project History Grid */}
              <section className="studio-projects">
                <h3 className="text-sm font-semibold text-zinc-300 mb-3">
                  {isAr ? 'أفلام المشروع ومسوداته' : 'Project films and drafts'}
                </h3>
                <p className="mb-1 text-sm text-zinc-400">{isAr
                  ? 'الفيلمان من أصول RAVEN. مسودات الإعدادات تبقى في هذه الجلسة. نزّل أي مسودة تريد فتحها لاحقًا.'
                  : 'The two films are RAVEN originals. Settings drafts stay in this session. Download a draft to reopen it later.'}</p>
                <div className="studio-library-actions mb-2">
                  <button type="button" className="studio-file-action" onClick={() => draftFile.current?.click()}>
                    {isAr ? 'استيراد مسودة JSON' : 'Import draft JSON'}
                  </button>
                  <input hidden ref={draftFile} type="file" accept=".json,application/json" onChange={e => {
                    const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; void importSession(file);
                  }} />
                  {selectedProject.status === 'idle' && <button type="button" className="studio-file-action" onClick={exportSession}>
                    {isAr ? 'تنزيل المسودة المحددة' : 'Download selected draft'}
                  </button>}
                </div>
                <p role="status" className="text-sm text-zinc-300">{fileMessage && ({
                  invalid: isAr ? 'لم تُفتح المسودة. تحقق من نوع الملف وإعداداته وصورة اللقطة.' : 'Draft could not open. Check the file type, settings and shot image.',
                  size: isAr ? 'يتجاوز ملف المسودة حد ٢٥٦ كيلوبايت.' : 'Draft exceeds the 256 KiB limit.',
                  imported: isAr ? 'فُتحت نسخة مستقلة من المسودة.' : 'Opened a separate copy of the draft.',
                  download: isAr ? 'بدأ تنزيل ملف المسودة.' : 'Draft download started.',
                  failed: isAr ? 'تعذّر فتح الملف أو تنزيله. بقيت المسودات في الجلسة.' : 'The file operation failed. Your session drafts are still here.',
                }[fileMessage])}</p>
                <div className="studio-takes">
                  {projects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        setPreviewCue(null);
                        selectProject(proj);
                        document.getElementById('project-preview')?.focus();
                      }}
                      aria-pressed={selectedProject.id === proj.id}
                      className={`text-start rounded-xl overflow-hidden border transition-all cursor-pointer ${
                        selectedProject.id === proj.id
                          ? 'border-indigo-500 bg-zinc-900 ring-1 ring-indigo-500/40'
                          : 'border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700'
                      }`}
                    >
                      <div className="aspect-video relative bg-zinc-950">
                        <img
                          src={proj.thumbnailUrl}
                          alt={!isAr && proj.titleEn ? proj.titleEn : proj.title}
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <Play className="w-6 h-6 text-white drop-shadow" />
                        </div>
                      </div>
                      <div className="p-2.5">
                        <div className="text-xs font-semibold text-zinc-200 truncate">
                          {!isAr && proj.titleEn ? proj.titleEn : proj.title}
                        </div>
                        <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                          {proj.status === 'idle' ? (isAr ? 'مسودة' : 'Draft') : 'RAVEN'} · {proj.duration}s
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
          </div>
        )}

        {currentTab === 'storyboard' && <CoastalBoardImport isAr={isAr} onCreated={() => setBoardNames(boardList())} />}
        {currentTab === 'storyboard' && (requestedBoard || boardNames.length>0) && (
          <section aria-label={isAr?'مسودات لوحة اللقطات':'Named storyboard drafts'} className="mb-5 space-y-3 rounded-xl border border-zinc-700 bg-zinc-900 p-4">
            <h2 className="font-semibold text-amber-200">{namedBoard?.board.name || (isAr?'مسودات لوحة اللقطات':'Named storyboard drafts')}</h2>
            {requestedBoard && !namedBoard && <p role="status">{isAr?'تعذرت قراءة هذه المسودة على هذا الجهاز.':'This draft could not be read on this device.'}</p>}
            {boardNames.length>0 && <label className="flex flex-wrap items-center gap-2">{isAr?'افتح مسودة باسمها':'Open a draft by name'}
              <select aria-label={isAr?'المسودات المسماة':'Named drafts'} value={namedBoard?.board.id||''} className="max-w-full rounded bg-zinc-800 p-2"
                onChange={e=>{const url=new URL('./',location.href);url.search=new URLSearchParams({nightBoard:e.target.value,lang}).toString();location.assign(url.href);}}>
                {!namedBoard && <option value="">{isAr?'اختر مسودة':'Choose a draft'}</option>}
                {boardNames.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}
              </select></label>}
            {namedBoard && <>
              <div className="flex flex-wrap items-center gap-4">
                <button type="button" className="rounded bg-amber-400 px-3 py-2 font-semibold text-zinc-950" disabled={JSON.stringify(storyboard)===JSON.stringify(namedBoard.board.scenes)} onClick={()=>{
                  const next=saveBoard(namedBoard,storyboard);setSaveFailed(!next);if(next)setNamedBoard(next);
                }}>{isAr?'احفظ تعديلات المسودة':'Save draft edits'}</button>
                <a href={boardReturn(namedBoard.board.source,lang)} className="py-2 text-amber-200 underline">{isAr?'ارجع إلى مشهدي':'Return to my scene'}</a>
              </div>
              <p role="status">{saveFailed?(isAr?'لم يتأكد حفظ التعديلات. تقدر تنزّل هذه النسخة.':'Edits could not be confirmed as saved. You can export this version.'):
                JSON.stringify(storyboard)===JSON.stringify(namedBoard.board.scenes)?(isAr?'المسودة محفوظة على هذا الجهاز.':'This draft is saved on this device.'):(isAr?'تعديلاتك ظاهرة هنا وتنتظر الحفظ.':'Your edits are on screen and waiting to be saved.')}</p>
              {omittedThumbnails && <p role="status">{isAr?'أعد التصدير بعد تحميل الصور لتظهر كلها في الملف.':'Export again once the images load to include each still.'}</p>}
            </>}
          </section>
        )}
        {currentTab === 'storyboard' && !requestedBoard && montage && (
          <section className="mb-5 rounded-xl border border-amber-400/40 bg-zinc-900 p-4" aria-labelledby="after-show-transfer">
            <h2 id="after-show-transfer" className="font-semibold text-amber-200">
              {isAr ? 'مونتاج بعد العرض' : 'After Show cut'}
            </h2>
            {montage === 'invalid' ? (
              <p className="my-2">{isAr ? 'تعذّر قراءة ترتيب اللقطات. افتح الجولة واختر لقطاتك من جديد.' : 'This shot order could not be read. Open your round to choose the shots again.'}</p>
            ) : !montageAccepted ? (
              <>
                <ol className="my-3 flex flex-wrap gap-2" aria-label={isAr ? 'ترتيب اللقطات' : 'Shot order'}>
                  {montageScenes(montage, lang).map(scene => (
                    <li key={scene.id} className="rounded bg-zinc-800 px-3 py-2">
                      {scene.sceneNumber}. {scene.title} · {scene.duration}{isAr ? ' ث' : 's'}
                    </li>
                  ))}
                </ol>
                <button className="me-3 mb-2 rounded bg-amber-400 px-3 py-2 text-zinc-950 font-semibold" type="button" onClick={() => {
                  setStoryboard(montageScenes(montage, lang));
                  setMontageAccepted(true);
                }}>{isAr ? 'استخدم اللقطات في لوحة المشاهد' : 'Use shots in storyboard'}</button>
              </>
            ) : (
              <p className="my-2">{isAr ? 'عدّل وصف اللقطات ثم نزّل نسخة من اللوحة للاحتفاظ بها.' : 'Edit the shot descriptions and download a copy to keep this board.'}</p>
            )}
            {omittedThumbnails && <p role="status" className="my-2 text-sm">{isAr ?
              'حُفظ النص والتوقيت. أعد التصدير بعد تحميل الصور لتظهر كلها في الملف.' :
              'Text and timing were exported. Export again once the images load to include each still.'}</p>}
            <a className="inline-block py-2 underline text-amber-200" href={returnToEdit(montage, lang)}>
              {isAr ? 'ارجع إلى جولتي' : 'Return to my round'}
            </a>
          </section>
        )}
        {currentTab === 'storyboard' && (!requestedBoard || namedBoard) && (!montage || montage === 'invalid' || montageAccepted || namedBoard) && (
          <div className="space-y-6">
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-amber-400" />
                    <span>
                      {isAr ? 'لوحة تسلسل المشاهد السينمائية' : 'Cinematic Storyboard Sequence'}
                    </span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    {isAr
                      ? `رتّب مشاهدك واضبط الانتقالات وحركة الكاميرا لكل لقطة قبل التصدير (${storyboard.length} مشاهد · ${totalStoryboardDuration} ثانية).`
                      : `Arrange scenes, camera moves, and transitions before exporting (${storyboard.length} scenes · ${totalStoryboardDuration}s).`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportStoryboard('pdf')}
                    disabled={storyboard.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-100 border border-zinc-700/80 font-medium text-xs transition-colors cursor-pointer"
                  >
                    {exportedFormat === 'pdf' ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>{isAr ? 'تم تنزيل PDF' : 'PDF Downloaded'}</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-4 h-4 text-amber-400" />
                        <span>{isAr ? 'تنزيل PDF' : 'Export PDF'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportStoryboard('json')}
                    disabled={storyboard.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-100 border border-zinc-700/80 font-medium text-xs transition-colors cursor-pointer"
                  >
                    {exportedFormat === 'json' ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>{isAr ? 'تم تنزيل JSON' : 'JSON Downloaded'}</span>
                      </>
                    ) : (
                      <>
                        <FileJson className="w-4 h-4 text-cyan-400" />
                        <span>{isAr ? 'تنزيل JSON' : 'Export JSON'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              {namedBoard?.board.source.kind === 'alley' && <p className="text-xs text-zinc-400">
                {isAr ? 'يتسع ملف مشهد الزقاق حتى ٨٠ لقطة و٤ ميبيبايت.' : 'A coastal scene file holds up to 80 shots and 4 MiB.'}
              </p>}
              {coastalExportError && <p role="status" className="text-sm text-amber-200">
                {coastalExportError === 'size'
                  ? (isAr ? 'تجاوز المشهد حجم الملف. احذف لقطة ثم أعد التنزيل.' : 'The scene exceeds the file limit. Remove a shot and retry the download.')
                  : (isAr ? 'تعذّر تصدير هذه اللوحة. راجع نصوص اللقطات وصورها ثم أعد المحاولة.' : 'This board could not be exported. Check its shot text and images and try again.')}
              </p>}
              <div className="studio-board-add">
                <input
                  type="text"
                  maxLength={namedBoard ? 500 : undefined}
                  value={newSceneTitle}
                  aria-label={isAr ? 'عنوان المشهد' : 'Scene title'}
                  onChange={(e) => setNewSceneTitle(e.target.value)}
                  placeholder={isAr ? 'عنوان المشهد...' : 'Scene title...'}
                  className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-100"
                />
                <input
                  type="text"
                  maxLength={namedBoard ? 8000 : undefined}
                  value={newScenePrompt}
                  aria-label={isAr ? 'وصف اللقطة' : 'Shot prompt'}
                  onChange={(e) => setNewScenePrompt(e.target.value)}
                  placeholder={isAr ? 'وصف اللقطة...' : 'Shot prompt...'}
                  className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-100 min-w-56 flex-1 sm:flex-initial"
                />
                <button
                  type="button"
                  disabled={Boolean(namedBoard && storyboard.length >= 80)}
                  onClick={handleAddScene}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'إضافة مشهد' : 'Add Scene'}</span>
                </button>
              </div>
            </div>

            <div className="studio-board-grid">
              {storyboard.map((scene) => (
                <div
                  key={scene.id}
                  className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-video relative bg-zinc-950">
                    {scene.town ? <CoastalStill town={scene.town} isAr={isAr} id={scene.id} title={scene.title} original={scene.thumbnail} /> : <img
                      src={scene.thumbnail}
                      data-storyboard-shot={montageAccepted || namedBoard ? scene.id : undefined}
                      alt={scene.title}
                      className={namedBoard?.board.source.kind==='manga'?'w-full h-full object-contain':'w-full h-full object-cover'}
                    />}
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/75 text-amber-400 font-mono text-xs font-bold">
                      #{scene.sceneNumber}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 id={"shot-order-" + scene.id} tabIndex={-1} className="font-bold text-sm text-white">{scene.title}</h3>
                      {montageAccepted || namedBoard ? (
                        <label className="block mt-2 text-sm text-zinc-300">
                          {isAr ? 'وصف حركة اللقطة' : 'Shot direction'} {scene.sceneNumber}
                          <textarea rows={3} maxLength={1000} value={scene.prompt} onChange={event => {
                            const prompt = event.target.value;
                            setStoryboard(current => current.map(item => item.id === scene.id ? {...item, prompt} : item));
                          }} className="mt-1 block w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5" />
                        </label>
                      ) : <p className="text-xs text-zinc-400 mt-1">{scene.prompt}</p>}
                    </div>
                    {scene.town && <CoastalFraming town={scene.town} isAr={isAr} onFocus={cell => {
                      setStoryboard(current => current.map(item => {
                        if (item.id !== scene.id || !item.town) return item;
                        const town = {...item.town};
                        if (cell === undefined) delete town.focus; else town.focus = cell;
                        return {...item, town};
                      }));
                    }} />}
                    {(namedBoard?.board.source.kind==='manga' || scene.town) && <label className="mb-2 block text-sm text-zinc-300">
                      {isAr ? 'مدة اللوحة بالثواني' : 'Panel duration in seconds'} {scene.sceneNumber}
                      <input type="number" data-town-duration={scene.town ? '' : undefined} min={1} max={120} step={1} value={scene.duration}
                        onChange={event => {
                          const seconds=event.currentTarget.valueAsNumber;
                          if(Number.isInteger(seconds) && seconds>=1 && seconds<=120)
                            setStoryboard(current=>current.map(item=>item.id===scene.id?{...item,duration:seconds}:item));
                        }} className="ms-2 w-20 rounded border border-zinc-700 bg-zinc-950 px-2 py-1" />
                    </label>}
                    <div className="studio-board-order" role="group" aria-label={(isAr ? 'ترتيب اللقطة ' : 'Move shot ') + scene.title}>
                      <button type="button" disabled={scene.sceneNumber === 1} onClick={() => moveScene(scene.id, -1)}>
                        {isAr ? 'حرّكها للأمام في الترتيب' : 'Move earlier'}</button>
                      <button type="button" disabled={scene.sceneNumber === storyboard.length} onClick={() => moveScene(scene.id, 1)}>
                        {isAr ? 'حرّكها للخلف في الترتيب' : 'Move later'}</button>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-xs text-zinc-400 font-mono">
                      <span>
                        {scene.camera} · {scene.duration}s · {scene.transition}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteScene(scene.id)}
                        className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                        title={isAr ? 'حذف المشهد' : 'Delete scene'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentTab === 'pexafy' && (
          <RavenSceneLibrary isAr={isAr} search={searchQuery} onSearch={setSearchQuery} onUseScene={handleUseRavenScene} />
        )}

        {currentTab === 'code' && (
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">
                  {isAr ? 'كود الربط البرمجي (API Playground)' : 'Runway / Studio API Snippet'}
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  {isAr
                    ? 'كود جاهز يعكس إعدادات النموذج والمشهد الحالية في الاستوديو.'
                    : 'Live-generated API request matching your current studio configuration.'}
                </p>
              </div>
              <CopyButton text={apiSnippet} isAr={isAr} label={isAr ? 'نسخ الكود' : 'Copy Snippet'} />
            </div>
            <pre
              dir="ltr"
              className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-cyan-300 font-mono overflow-x-auto leading-relaxed"
            >
              <code>{apiSnippet}</code>
            </pre>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
