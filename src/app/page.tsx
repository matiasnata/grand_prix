'use client';

import { useMemo, useState } from 'react';
import { Award, ListOrdered, Trophy, Users } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import {
  type ActiveTab,
  NavigationTabs,
} from '@/components/layout/NavigationTabs';
import { StatCard } from '@/components/ui/StatCard';
import { FileUploadDropzone } from '@/components/upload/FileUploadDropzone';
import { ParseSummaryBanner } from '@/components/upload/ParseSummaryBanner';
import { ClubStandingsView } from '@/components/views/ClubStandingsView';
import { EventResultsView } from '@/components/views/EventResultsView';
import { RecordsView } from '@/components/views/RecordsView';
import { SwimmerSearchView } from '@/components/views/SwimmerSearchView';
import { useMeetData } from '@/hooks/useMeetData';
import { getMeetOverviewStats } from '@/lib/domain/filters';

export default function HomePage() {
  const {
    meetData,
    isHydrated,
    isLoadingFile,
    errorMessage,
    isPublicView,
    loadFile,
    loadSampleData,
    exportJson,
    togglePublicView,
    dismissError,
  } = useMeetData();

  const [activeTab, setActiveTab] = useState<ActiveTab>('results');
  const [showUploaderModal, setShowUploaderModal] = useState(false);
  const [swimmerSearchQuery, setSwimmerSearchQuery] = useState('');
  const [swimmerClubFilter, setSwimmerClubFilter] = useState('todos');

  const overviewStats = useMemo(
    () => (meetData ? getMeetOverviewStats(meetData) : null),
    [meetData]
  );

  const handleFileSelected = async (file: File) => {
    await loadFile(file);
    setShowUploaderModal(false);
    setActiveTab('results');
  };

  const handleLoadSample = () => {
    loadSampleData();
    setShowUploaderModal(false);
    setActiveTab('results');
  };

  const handleJumpToClubSwimmers = (clubName: string) => {
    setSwimmerSearchQuery('');
    setSwimmerClubFilter(clubName);
    setActiveTab('swimmers');
  };

  const handleJumpToSwimmer = (swimmerName: string, clubName: string) => {
    setSwimmerSearchQuery(swimmerName);
    setSwimmerClubFilter(clubName);
    setActiveTab('swimmers');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        meet={meetData}
        isPublicView={isPublicView}
        onTogglePublicView={togglePublicView}
        onExportJson={exportJson}
        onOpenUploader={() => setShowUploaderModal((prev) => !prev)}
      />

      {meetData && (
        <NavigationTabs
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          brokenRecordsCount={overviewStats?.recordsBrokenCount ?? 0}
        />
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {!isHydrated ? (
          <div className="flex items-center justify-center py-20 text-sm text-slate-500">
            Cargando resultados del torneo...
          </div>
        ) : !meetData ? (
          <FileUploadDropzone
            isLoading={isLoadingFile}
            errorMessage={errorMessage}
            onFileSelected={handleFileSelected}
            onLoadSample={handleLoadSample}
            onDismissError={dismissError}
          />
        ) : (
          <div className="space-y-6">
            {showUploaderModal && !isPublicView && (
              <div className="no-print">
                <FileUploadDropzone
                  compact
                  isLoading={isLoadingFile}
                  errorMessage={errorMessage}
                  onFileSelected={handleFileSelected}
                  onLoadSample={handleLoadSample}
                  onDismissError={dismissError}
                  onCancel={() => setShowUploaderModal(false)}
                />
              </div>
            )}

            {!isPublicView && <ParseSummaryBanner meet={meetData} />}

            {/* Métricas resumen del torneo */}
            {overviewStats && (
              <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                  label="Pruebas"
                  value={overviewStats.totalEvents}
                  icon={ListOrdered}
                  accent="blue"
                />
                <StatCard
                  label="Clubes participantes"
                  value={overviewStats.totalClubs}
                  icon={Trophy}
                  accent="amber"
                />
                <StatCard
                  label="Nadadores"
                  value={overviewStats.totalSwimmers}
                  icon={Users}
                  accent="emerald"
                />
                <StatCard
                  label="Récords batidos"
                  value={overviewStats.recordsBrokenCount}
                  icon={Award}
                  accent="cyan"
                />
              </section>
            )}

            {/* Vista activa */}
            {activeTab === 'results' && (
              <EventResultsView
                meet={meetData}
                onSelectSwimmer={handleJumpToSwimmer}
              />
            )}

            {activeTab === 'clubs' && (
              <ClubStandingsView
                meet={meetData}
                onSelectClub={handleJumpToClubSwimmers}
              />
            )}

            {activeTab === 'swimmers' && (
              <SwimmerSearchView
                meet={meetData}
                searchQuery={swimmerSearchQuery}
                selectedClub={swimmerClubFilter}
                onChangeSearchQuery={setSwimmerSearchQuery}
                onChangeSelectedClub={setSwimmerClubFilter}
              />
            )}

            {activeTab === 'records' && <RecordsView meet={meetData} />}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white/80 py-4 text-center text-xs text-slate-500">
        Grand Prix Master · Visualizador de Resultados HY-TEK Meet Manager 7.0
      </footer>
    </div>
  );
}
