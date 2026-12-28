/* Explore Roadmaps page: lists the three static recommended roadmaps. */

import { PageHeader } from '../../components/PageHeader.jsx';
import { Toast } from '../../components/Toast.jsx';
import { useToast } from '../../components/useToast.js';
import { ROADMAPS } from '../../data/roadmaps.js';
import { useAppStore } from '../../store/useAppStore.js';
import { RoadmapCard } from './RoadmapCard.jsx';

export function RoadmapsPage() {
  const createPlanFromRoadmap = useAppStore((state) => state.createPlanFromRoadmap);
  const { toast, showToast, dismiss } = useToast();

  function handleAdd(roadmap) {
    createPlanFromRoadmap(roadmap);
    showToast(`Added “${roadmap.title}” to My Learning.`);
  }

  return (
    <>
      <PageHeader
        title="Explore Roadmaps"
        subtitle="Start with a structured, curated path and customise it in My Learning."
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
        {ROADMAPS.map((roadmap) => (
          <RoadmapCard key={roadmap.id} roadmap={roadmap} onAdd={handleAdd} />
        ))}
      </div>
      <Toast toast={toast} onDismiss={dismiss} />
    </>
  );
}
