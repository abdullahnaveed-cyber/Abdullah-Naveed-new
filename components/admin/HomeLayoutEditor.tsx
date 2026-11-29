"use client";
import { useState, useTransition } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { saveHomeLayout } from "@/app/admin/(protected)/home/actions";
import type { HomeLayoutItem } from "@/lib/home-layout";

function Row({ item, index, onToggle }: { item: HomeLayoutItem; index: number; onToggle: (key: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.key });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.6 : 1 }}
      className="flex items-center justify-between gap-4 rounded-xl border border-[#e3e3e3] bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <span {...attributes} {...listeners} role="button" tabIndex={0} aria-label={`Drag to move ${item.label}`}
          className="cursor-grab select-none px-1 text-lg leading-none text-[#8c9196]">⠿</span>
        <p className="text-sm font-medium text-[#1a1d21]">{index + 1}. {item.label}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${item.visible ? "bg-[#aee9d1] text-[#005d3b]" : "bg-[#ebebeb] text-[#303030]"}`}>{item.visible ? "Visible" : "Hidden"}</span>
        <button onClick={() => onToggle(item.key)} className="rounded-lg border border-[#c9cccf] px-3 py-1.5 text-sm hover:bg-[#f6f6f7]">{item.visible ? "Hide" : "Show"}</button>
      </div>
    </div>
  );
}

export function HomeLayoutEditor({ initial }: { initial: HomeLayoutItem[] }) {
  const [items, setItems] = useState(initial);
  const [status, setStatus] = useState("All changes saved");
  const [pending, startTransition] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function persist(next: HomeLayoutItem[]) {
    setItems(next);
    setStatus("Saving…");
    startTransition(async () => {
      try {
        await saveHomeLayout(next.map((x) => x.key), next.filter((x) => !x.visible).map((x) => x.key));
        setStatus("All changes saved");
      } catch {
        setStatus("Could not save. Please try again.");
      }
    });
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    persist(arrayMove(items, items.findIndex((i) => i.key === active.id), items.findIndex((i) => i.key === over.id)));
  }

  function toggle(key: string) {
    persist(items.map((x) => (x.key === key ? { ...x, visible: !x.visible } : x)));
  }

  return (
    <div className="space-y-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((i) => i.key)} strategy={verticalListSortingStrategy}>
          {items.map((item, i) => <Row key={item.key} item={item} index={i} onToggle={toggle} />)}
        </SortableContext>
      </DndContext>
      <p className="pt-2 text-xs text-[#616161]">{pending ? "Saving…" : status}</p>
    </div>
  );
}
