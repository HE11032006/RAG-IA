import { invoke, isTauri } from "@tauri-apps/api/core";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import "./App.css";

type View = "library" | "workspace";
type Layout = "grid" | "list";
type LibraryDocument = { id: number; title: string; pageCount: number };

type IconName =
  | "add" | "arrowBack" | "book" | "close" | "dots" | "grid" | "list"
  | "search" | "settings" | "sort" | "upload" | "pdf" | "send" | "note";

const demoNotebooks = [
  ["Algorithmique et Structures L2", "18 juil. 2026 · 3 sources", "book"],
  ["Réseaux et Routage Statique", "02 juil. 2026 · 2 sources", "book"],
  ["Bases de Données Relationnelles", "21 juin 2026 · 4 sources", "book"],
  ["Développement Web Moderne", "14 mai 2026 · 6 sources", "book"],
  ["Programmation Orientée Objet", "07 mai 2026 · 2 sources", "book"],
  ["Mathématiques Discrètes", "29 avr. 2026 · 4 sources", "book"],
  ["Architecture des Ordinateurs", "24 avr. 2026 · 5 sources", "book"],
  ["Systèmes d’Exploitation Linux", "07 mars 2026 · 3 sources", "book"],
] as const;

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  const paths: Record<IconName, ReactNode> = {
    add: <><path d="M12 5v14M5 12h14" /></>,
    arrowBack: <><path d="M19 12H5M11 18l-6-6 6-6" /></>,
    book: <><path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h4.5v17H7a2.5 2.5 0 0 0-2.5 2.5z" /><path d="M19.5 5.5A2.5 2.5 0 0 0 17 3h-5.5v17H17a2.5 2.5 0 0 1 2.5 2.5zM7.5 7h2M7.5 11h2M14.5 7h2M14.5 11h2" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    dots: <><path d="M12 5.2h.01M12 12h.01M12 18.8h.01" strokeWidth="3.2" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    list: <><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" strokeWidth="2.7" /></>,
    search: <><circle cx="10.8" cy="10.8" r="5.8" /><path d="m16 16 4 4" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.05 2.05-.06-.06A1.7 1.7 0 0 0 15.8 18.6a1.7 1.7 0 0 0-1 1.55v.09h-2.9v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06-2.05-2.05.06-.06A1.7 1.7 0 0 0 7.3 15a1.7 1.7 0 0 0-1.55-1H5.7v-2.9h.09A1.7 1.7 0 0 0 7.3 10a1.7 1.7 0 0 0-.34-1.88L6.9 8.06 8.95 6l.06.06A1.7 1.7 0 0 0 10.9 6.4a1.7 1.7 0 0 0 1-1.55v-.09h2.9v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.05 2.05-.06.06A1.7 1.7 0 0 0 19.4 10a1.7 1.7 0 0 0 1.55 1h.09V14h-.09a1.7 1.7 0 0 0-1.55 1Z" /></>,
    sort: <><path d="M8 6h12M4 6h.01M4 12h.01M4 18h.01M8 12h8M8 18h4" strokeWidth="2.4" /></>,
    upload: <><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /></>,
    pdf: <><path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 16h8M8 12h3" /></>,
    send: <><path d="m21 3-7.5 18-2.8-7.7L3 10.5 21 3Z" /><path d="m10.7 13.3 4.4-4.4" /></>,
    note: <><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function App() {
  const [view, setView] = useState<View>("library");
  const [layout, setLayout] = useState<Layout>("grid");
  const [filter, setFilter] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [documents, setDocuments] = useState<LibraryDocument[]>([]);

  useEffect(() => {
    if (!isTauri()) return;
    void invoke<LibraryDocument[]>("list_library_documents").then(setDocuments).catch(() => undefined);
  }, []);

  const items = useMemo(() => {
    const source = documents.length > 0
      ? documents.map((document) => [document.title, `${document.pageCount} pages · document local`, "pdf"] as const)
      : demoNotebooks;
    return source.filter(([title]) => title.toLocaleLowerCase().includes(filter.toLocaleLowerCase()));
  }, [documents, filter]);

  return <div className="lectio-app">
    {view === "library" ? <LibraryScreen filter={filter} items={items} layout={layout} setFilter={setFilter} setLayout={setLayout} openSettings={() => setSettingsOpen(true)} openWorkspace={() => setView("workspace")} /> : <WorkspaceScreen goHome={() => setView("library")} openSettings={() => setSettingsOpen(true)} />}
    {settingsOpen && <SettingsDialog close={() => setSettingsOpen(false)} />}
  </div>;
}

function LibraryScreen({ filter, items, layout, setFilter, setLayout, openSettings, openWorkspace }: { filter: string; items: readonly (readonly [string, string, string])[]; layout: Layout; setFilter: (value: string) => void; setLayout: (value: Layout) => void; openSettings: () => void; openWorkspace: () => void }) {
  return <><header className="home-topbar">
    <div className="home-brand"><Icon name="book" size={27} /><span>Lectio</span></div>
    <div className="home-actions">
      <label className="notebook-search"><Icon name="search" size={17} /><input aria-label="Rechercher des notebooks" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Rechercher des notebooks" type="search" /></label>
      <div className="view-toggle" aria-label="Mode d’affichage"><button aria-label="Affichage en mosaïque" className={layout === "grid" ? "active" : ""} onClick={() => setLayout("grid")} type="button"><Icon name="grid" size={17} /></button><button aria-label="Affichage en liste" className={layout === "list" ? "active" : ""} onClick={() => setLayout("list")} type="button"><Icon name="list" size={17} /></button></div>
      <button className="icon-button" aria-label="Paramètres" onClick={openSettings} type="button"><Icon name="settings" size={20} /></button>
    </div>
  </header>
  <main className="notebooks-main">
    <div className="section-bar"><div className="section-title"><h1>Mes notebooks</h1><button className="icon-button" aria-label="Trier les notebooks" type="button"><Icon name="sort" size={18} /></button></div><button className="new-notebook" onClick={openWorkspace} type="button"><Icon name="add" size={19} /> Nouveau notebook</button></div>
    <div className={`notebook-collection ${layout}`}>
      {items.map(([title, caption, icon]) => <article className="notebook-card" key={title} onClick={openWorkspace} tabIndex={0} role="button" onKeyDown={(event) => { if (event.key === "Enter") openWorkspace(); }}>
        <div className="card-top"><div className="notebook-symbol"><Icon name={icon === "pdf" ? "pdf" : "book"} size={20} /></div><button className="icon-button card-menu" aria-label={`Options de ${title}`} onClick={(event) => event.stopPropagation()} type="button"><Icon name="dots" size={19} /></button></div>
        <div><h2>{title}</h2><p>{caption}</p></div>
      </article>)}
    </div>
    {items.length === 0 && <p className="empty-filter">Aucun notebook ne correspond à cette recherche.</p>}
  </main></>;
}

function WorkspaceScreen({ goHome, openSettings }: { goHome: () => void; openSettings: () => void }) {
  const [question, setQuestion] = useState("");
  return <div className="workspace-screen"><header className="workspace-topbar"><div className="workspace-top-left"><button className="icon-button" aria-label="Retour aux notebooks" onClick={goHome} type="button"><Icon name="arrowBack" size={19} /></button><button className="notebooks-link" onClick={goHome} type="button">Mes notebooks</button></div><div className="workspace-top-right"><button className="icon-button" aria-label="Paramètres" onClick={openSettings} type="button"><Icon name="settings" size={19} /></button></div></header>
    <div className="workspace-layout"><aside className="sources-panel"><div className="sources-header"><h2>Sources</h2></div><div className="source-actions"><button type="button"><Icon name="add" size={17} />Ajouter des sources</button><button type="button"><Icon name="note" size={17} />Créer une note</button></div><div className="sources-search"><input aria-label="Rechercher de nouvelles sources" placeholder="Rechercher de nouvelles sources" /><button className="icon-button" aria-label="Rechercher" type="button"><Icon name="search" size={18} /></button></div><div className="select-sources"><button className="icon-button" aria-label="Trier les sources" type="button"><Icon name="sort" size={17} /></button><label>Tout sélectionner <input defaultChecked type="checkbox" /></label></div><ul className="source-list"><li><input defaultChecked type="checkbox" /><Icon name="pdf" size={19} /><span>Ajoutez un PDF pour commencer</span></li></ul><div className="sources-footer"><button type="button"><Icon name="upload" size={18} />Ajouter des sources</button></div></aside>
      <main className="conversation"><div className="conversation-intro"><div className="conversation-logo"><Icon name="book" size={30} /></div><h1>Que souhaitez-vous apprendre ?</h1><p>Posez une question sur vos sources. Chaque résultat reste lié à sa page d’origine.</p></div><div className="question-composer"><textarea aria-label="Votre question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Posez une question sur vos sources…" rows={3} /><div className="composer-bottom"><button className="composer-add" type="button"><Icon name="add" size={18} /> Ajouter une source</button><button className="send-button" aria-label="Envoyer la question" disabled={!question.trim()} type="button"><Icon name="send" size={18} /></button></div></div></main>
      <aside className="studio-panel"><div className="studio-header"><h2>Studio</h2></div><div className="studio-empty"><Icon name="note" size={26} /><h3>Créez à partir de vos sources</h3><p>Notes, guides de révision et synthèses apparaîtront ici.</p></div></aside>
    </div></div>;
}

function SettingsDialog({ close }: { close: () => void }) {
  return <div className="dialog-layer" role="presentation"><button className="dialog-scrim" aria-label="Fermer les paramètres" onClick={close} type="button" /><section aria-modal="true" aria-labelledby="settings-title" className="settings-dialog" role="dialog"><aside className="settings-nav"><p>Paramètres</p><button className="selected" type="button"><Icon name="settings" size={18} />Général</button><p>Système</p><button type="button"><Icon name="book" size={18} />Stockage</button><p>Application</p><button type="button"><Icon name="note" size={18} />À propos</button></aside><div className="settings-content"><button className="icon-button close-settings" aria-label="Fermer les paramètres" onClick={close} type="button"><Icon name="close" size={20} /></button><h1 id="settings-title">Général</h1><p>Réglez les préférences locales de Lectio. Aucun réglage ne quitte votre appareil.</p><div className="setting-row"><div><h2>Langue de l’interface</h2><p>Français (FR)</p></div><button type="button">Français</button></div><div className="setting-row"><div><h2>Aperçu automatique de la page citée</h2><p>Ouvrir la page source lorsque vous sélectionnez un extrait.</p></div><button className="dark-button" type="button">Activé</button></div><div className="setting-row"><div><h2>Connexion réseau</h2><p>Lectio ne contacte aucun serveur.</p></div><span className="local-status">Hors ligne</span></div></div></section></div>;
}

export default App;
