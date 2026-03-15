import React, { useState, useEffect } from 'react';
import { Plus, Edit2, ChevronRight, X, ChevronLeft, Layers, ChevronDown, GripVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Category } from '../types/category';
import { Transaction } from '../types/transaction';
import { View } from '../types/index';
import { cn } from '../components/ui';
import { useAppStore } from '../store/appStore';

// ── Types ─────────────────────────────────────────────────────────────────────

const TYPE_BADGE: Record<string, { label: string; bg: string; text: string }> = {
  expense: { label: 'РАЗХОД',  bg: 'bg-rose-50 dark:bg-rose-500/10',       text: 'text-rose-500' },
  income:  { label: 'ПРИХОД',  bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-500' },
  both:    { label: 'И ДВЕТЕ', bg: 'bg-blue-50 dark:bg-blue-500/10',       text: 'text-blue-500' },
};

const CATEGORY_ICONS = [
  '🍽️','🚗','🏠','🎬','💊','👗','📚','🏋️','🍜','🛍️',
  '💡','💼','💻','📈','🎁','✈️','🎮','🐾','🌿','☕',
  '🎵','🏥','🔧','📱','🍺','🎓','💰','🏦','⚽','🎨',
  '🛒','🚌','💸','🆘','🎯','📊','🏢','🪙','💹','🏘️',
  '💵','🏆','⛽','💧','⚡','🌐','🔥','🛵','🛠️','🛡️',
  '🅿️','🎟️','🐷','🐖','💎','💍','🚜','🚲',
  '🚤','🚂','🚁','🚀','🛸','🛰️','🔭','🔬','🧬','🧪',
  '🌡️','🧹','🧺','🧻','🧼','🧽','🪣','🧴','🛎️','🔑',
  '🗝️','🔨','🪓','⛏️','⚒️','🗡️','⚔️','🔫','🏹',
  '🪛','🔩','⚙️','🗜️','⚖️','🦯','🔗','⛓️',
  '🪝','🧰','🧲','🪜','🧫','🕳️',
  '💉','🩸','🩹','🩺','🪒','🦷','🦴','👅','👄',
  '👁️','🧠','👤','👥',
];

const CATEGORY_COLORS = [
  '#ef4444','#f97316','#eab308','#10b981','#3b82f6',
  '#8b5cf6','#ec4899','#06b6d4','#f59e0b','#84cc16',
  '#14b8a6','#a855f7','#64748b','#d946ef','#0ea5e9',
];

// ── DragHandle ────────────────────────────────────────────────────────────────

function DragHandle({ onMouseDown }: { onMouseDown?: (e: React.MouseEvent) => void }) {
  return (
    <div
      onMouseDown={onMouseDown}
      className="flex flex-col gap-[3.5px] p-2 cursor-grab active:cursor-grabbing select-none flex-shrink-0 rounded-lg hover:bg-white/5 transition-colors"
    >
      {[0, 1, 2].map((r) => (
        <div key={r} className="flex gap-[3.5px]">
          <div className="w-[3px] h-[3px] rounded-full bg-slate-600" />
          <div className="w-[3px] h-[3px] rounded-full bg-slate-600" />
        </div>
      ))}
    </div>
  );
}

// ── DragState ─────────────────────────────────────────────────────────────────

interface DragState {
  dragId: number;
  sourceParentId: number | null;
  overParentId: number | null;
  overIndex: number | null;
}

// ── DropZone ──────────────────────────────────────────────────────────────────

function DropZone({
  idx,
  onHover,
  drag,
  parentId,
}: {
  idx: number;
  onHover: (idx: number) => void;
  drag: DragState | null;
  parentId: number | null;
}) {
  const isActive = drag && drag.overParentId === parentId && drag.overIndex === idx;

  return (
    <div
      className="relative h-4 -my-2 z-10"
      onMouseEnter={() => drag && onHover(idx)}
    >
      <motion.div
        animate={{ scaleY: isActive ? 1 : 0, opacity: isActive ? 1 : 0 }}
        transition={{ duration: 0.12 }}
        className="absolute inset-x-0 top-0 h-[3px] rounded-full bg-[#4F75FF] origin-center"
      />
    </div>
  );
}

// ── RootHeader ────────────────────────────────────────────────────────────────

function RootHeader({
  root,
  txCount,
  childCount,
  onEdit,
  onStartDrag,
  hoverSelf,
  open,
  onToggle,
}: {
  root: Category;
  txCount: number;
  childCount: number;
  onEdit: () => void;
  onStartDrag: () => void;
  hoverSelf: () => void;
  open: boolean;
  onToggle: () => void;
}) {
  const badge = TYPE_BADGE[root.type];

  return (
    <div className="flex items-center p-6 gap-4" onMouseEnter={hoverSelf}>
      <DragHandle onMouseDown={(e) => { e.preventDefault(); onStartDrag(); }} />

      <div className="flex items-center gap-4 flex-1 cursor-pointer select-none" onClick={onToggle}>
        <div
          className="w-16 h-16 rounded-[24px] flex items-center justify-center text-3xl flex-shrink-0"
          style={{ backgroundColor: root.color + '15', border: `1px solid ${root.color}33` }}
        >
          {root.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-bold text-xl text-slate-900 dark:text-white tracking-tight">{root.name}</p>
            <span className={cn('text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider', badge.bg, badge.text)}>
              {badge.label}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-1">
            {childCount} подкатегории · {txCount} трансакция
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={onEdit}
          className="p-2 text-slate-300 hover:text-slate-600 dark:hover:text-white transition-colors"
        >
          <Edit2 size={20} />
        </button>
        <button
          onClick={onToggle}
          className="p-2 text-slate-300 hover:text-slate-600 dark:hover:text-white transition-colors"
        >
          <ChevronDown size={24} className={cn('transition-transform duration-300', open && 'rotate-180')} />
        </button>
      </div>
    </div>
  );
}

// ── ChildRow ──────────────────────────────────────────────────────────────────

function ChildRow({
  cat,
  subChildren,
  local,
  getTxCount,
  drag,
  onAdd,
  onEdit,
  onStartDrag,
  onHoverOver,
  depth,
}: {
  cat: Category;
  subChildren: Category[];
  local: Category[];
  getTxCount: (c: Category) => number;
  drag: DragState | null;
  onAdd: (parentId: number | null) => void;
  onEdit: (cat: Category) => void;
  onStartDrag: (id: number) => void;
  onHoverOver: (idx: number) => void;
  depth: number;
}) {
  const [open, setOpen] = useState(false);
  const badge = TYPE_BADGE[cat.type];
  const txCount = getTxCount(cat);
  const hasChildren = subChildren.length > 0;

  return (
    <div style={{ paddingLeft: (depth - 1) * 12 }}>
      <div className="flex items-center py-4 pl-6 pr-4 group transition-colors gap-4">
        <DragHandle onMouseDown={(e) => { e.preventDefault(); onStartDrag(cat.id); }} />

        <div className="w-[3px] h-8 rounded-full" style={{ backgroundColor: cat.color + '44' }} />

        <div
          className="w-11 h-11 rounded-[14px] flex items-center justify-center text-xl flex-shrink-0"
          style={{ backgroundColor: cat.color + '15', border: `1px solid ${cat.color}33` }}
        >
          {cat.icon}
        </div>

        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => hasChildren && setOpen((o) => !o)}>
          <div className="flex items-center gap-2">
            <p className="font-bold text-base text-slate-900 dark:text-white tracking-tight truncate">{cat.name}</p>
            <span className={cn('text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0', badge.bg, badge.text)}>
              {badge.label}
            </span>
          </div>
          {txCount > 0 && (
            <p className="text-[11px] text-slate-400 font-medium">
              {txCount} трансакция
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          {depth < 2 && (
            <button
              onClick={() => onAdd(cat.id)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 transition-all"
              title="Добави подкатегория"
            >
              <Plus size={16} />
            </button>
          )}
          <button
            onClick={() => onEdit(cat)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all"
          >
            <Edit2 size={16} />
          </button>
          {hasChildren && (
            <button
              onClick={() => setOpen((o) => !o)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all"
            >
              <ChevronDown size={18} className={cn('transition-transform duration-200', open && 'rotate-180')} />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden pl-6 bg-black/10"
          >
            <motion.div layout className="space-y-0.5">
              {subChildren.map((child) => (
                <motion.div
                  key={child.id}
                  layout
                  layoutId={`cat-${child.id}`}
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  style={{ opacity: drag?.dragId === child.id ? 0.35 : 1 }}
                >
                  <ChildRow
                    cat={child}
                    subChildren={local.filter((c) => c.parent_id === child.id)}
                    local={local}
                    getTxCount={getTxCount}
                    drag={drag}
                    onAdd={onAdd}
                    onEdit={onEdit}
                    onStartDrag={onStartDrag}
                    onHoverOver={onHoverOver}
                    depth={depth + 1}
                  />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── ChildrenList ──────────────────────────────────────────────────────────────

function ChildrenList({
  parentId,
  items,
  drag,
  local,
  getTxCount,
  onAdd,
  onEdit,
  onStartDrag,
  onHoverOver,
  isDropZone,
  open,
}: {
  parentId: number;
  items: Category[];
  drag: DragState | null;
  local: Category[];
  getTxCount: (c: Category) => number;
  onAdd: (parentId: number | null) => void;
  onEdit: (cat: Category) => void;
  onStartDrag: (id: number) => void;
  onHoverOver: (idx: number) => void;
  isDropZone: boolean;
  open: boolean;
}) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          className="overflow-hidden"
        >
          <div
            className={cn(
              'pb-4 border-t border-slate-100 dark:border-white/5 pt-2 transition-colors duration-200',
              isDropZone && 'bg-blue-500/5'
            )}
          >
            <DropZone idx={0} onHover={onHoverOver} drag={drag} parentId={parentId} />

            <motion.div layout className="space-y-0">
              {items.map((cat, idx) => {
                const isDragging = drag?.dragId === cat.id;
                const subChildren = local.filter((c) => c.parent_id === cat.id);

                return (
                  <motion.div
                    key={cat.id}
                    layout
                    layoutId={`cat-${cat.id}`}
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    style={{ opacity: isDragging ? 0.35 : 1 }}
                  >
                    <ChildRow
                      cat={cat}
                      subChildren={subChildren}
                      local={local}
                      getTxCount={getTxCount}
                      drag={drag}
                      onAdd={onAdd}
                      onEdit={onEdit}
                      onStartDrag={onStartDrag}
                      onHoverOver={onHoverOver}
                      depth={1}
                    />
                    <DropZone idx={idx + 1} onHover={onHoverOver} drag={drag} parentId={parentId} />
                  </motion.div>
                );
              })}
            </motion.div>

            <div className="px-6 mt-2">
              <button
                onClick={() => onAdd(parentId)}
                className="w-full py-4 flex items-center justify-center gap-2 text-[#4F75FF] text-sm font-bold border-2 border-dashed border-[#4F75FF]/20 rounded-[20px] hover:border-[#4F75FF]/40 hover:bg-[#4F75FF]/5 transition-all"
              >
                <Plus size={18} /> Добави подкатегория
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── CategoriesTree ────────────────────────────────────────────────────────────

export function CategoriesTree({
  categories,
  transactions,
  onAdd,
  onEdit,
  onReorder,
  onMove,
}: {
  categories: Category[];
  transactions: Transaction[];
  onAdd: (parentId: number | null) => void;
  onEdit: (cat: Category) => void;
  onReorder: (ids: number[]) => void;
  onMove: (id: number, newParentId: number | null, siblingIds: number[]) => void;
}) {
  const [local, setLocal]           = useState<Category[]>([]);
  const [drag, setDrag]             = useState<DragState | null>(null);
  const [dropTarget, setDropTarget] = useState<number | null>(null);
  const [openMap, setOpenMap]       = useState<Record<number, boolean>>({});

  useEffect(() => { setLocal(categories); }, [categories]);

  const getTxCount = (cat: Category, cats: Category[]): number => {
    const direct = transactions.filter((t) => t.category_id === cat.id && !t.is_archived).length;
    return direct + cats.filter((c) => c.parent_id === cat.id).reduce((a, c) => a + getTxCount(c, cats), 0);
  };

  const roots = local
    .filter((c) => c.parent_id === null)
    .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
  const toggleOpen = (id: number) => setOpenMap((m) => ({ ...m, [id]: !(m[id] ?? true) }));

  const startDrag = (catId: number, sourceParentId: number | null) => {
    setDrag({ dragId: catId, sourceParentId, overParentId: sourceParentId, overIndex: null });
  };

  const getDescendantIds = (id: number, cats: Category[]): number[] => {
    const children = cats.filter((c) => c.parent_id === id);
    return [...children.map((c) => c.id), ...children.flatMap((c) => getDescendantIds(c.id, cats))];
  };

  const hoverOver = (overParentId: number | null, overIndex: number) => {
    if (!drag) return;
    if (drag.dragId === overParentId) return;
    
    // Prevent dropping a parent into its own descendant
    const descendants = getDescendantIds(drag.dragId, local);
    if (overParentId !== null && descendants.includes(overParentId)) return;

    setDrag((d) => d ? { ...d, overParentId, overIndex } : null);

    setLocal((prev) => {
      const dragged = prev.find((c) => c.id === drag.dragId);
      if (!dragged) return prev;

      let next      = prev.filter((c) => c.id !== drag.dragId);
      const siblings = next.filter((c) => c.parent_id === overParentId);
      const others   = next.filter((c) => c.parent_id !== overParentId);
      const clamped  = Math.min(overIndex, siblings.length);
      siblings.splice(clamped, 0, { ...dragged, parent_id: overParentId });

      return [...others, ...siblings];
    });
  };

  const hoverRootCard = (rootId: number) => {
    if (!drag) return;
    if (drag.dragId === rootId) return;
    setDropTarget(rootId);
    if (drag.overParentId !== rootId) {
      const children = local.filter((c) => c.parent_id === rootId);
      hoverOver(rootId, children.length);
    }
  };

  const leaveRootCard = () => setDropTarget(null);

  const commitDrop = () => {
    if (!drag) return;
    const finalParent = drag.overParentId;
    const siblings    = local.filter((c) => c.parent_id === finalParent).map((c) => c.id);

    if (finalParent === drag.sourceParentId) {
      onReorder(siblings);
    } else {
      onMove(drag.dragId, finalParent, siblings);
    }

    setDrag(null);
    setDropTarget(null);
  };

  const cancelDrag = () => {
    setLocal(categories);
    setDrag(null);
    setDropTarget(null);
  };

  useEffect(() => {
    if (!drag) return;
    const up  = () => commitDrop();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') cancelDrag(); };
    window.addEventListener('mouseup', up);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('mouseup', up); window.removeEventListener('keydown', key); };
  }, [drag, local]);

  return (
    <div>
      <motion.div layout className="space-y-6">
        {roots.map((root, rootIdx) => {
          const isDropTarget = dropTarget === root.id && drag?.dragId !== root.id;
          const children     = local.filter((c) => c.parent_id === root.id);

          return (
            <motion.div
              key={root.id}
              layout
              layoutId={`cat-${root.id}`}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              style={{ opacity: drag?.dragId === root.id ? 0.45 : 1 }}
            >
              <div
                className={cn(
                  'bg-white dark:bg-[#111827] rounded-[32px] border transition-all duration-200 shadow-sm overflow-hidden',
                  isDropTarget
                    ? 'border-[#4F75FF] ring-2 ring-[#4F75FF]/20 shadow-[0_4px_24px_rgba(79,117,255,0.18)]'
                    : 'border-slate-100 dark:border-white/5'
                )}
                onMouseEnter={() => drag && hoverRootCard(root.id)}
                onMouseLeave={leaveRootCard}
              >
                <RootHeader
                  root={root}
                  txCount={getTxCount(root, local)}
                  childCount={children.length}
                  onEdit={() => onEdit(root)}
                  onStartDrag={() => startDrag(root.id, null)}
                  hoverSelf={() => hoverOver(null, rootIdx)}
                  open={openMap[root.id] ?? true}
                  onToggle={() => toggleOpen(root.id)}
                />
                <ChildrenList
                  parentId={root.id}
                  items={children}
                  drag={drag}
                  local={local}
                  getTxCount={(c) => getTxCount(c, local)}
                  onAdd={onAdd}
                  onEdit={onEdit}
                  onStartDrag={(id) => startDrag(id, root.id)}
                  onHoverOver={(idx) => hoverOver(root.id, idx)}
                  isDropZone={isDropTarget}
                  open={openMap[root.id] ?? true}
                />
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

// ── CategoryForm ──────────────────────────────────────────────────────────────

export function CategoryForm({
  category,
  categories,
  onSubmit,
  onDelete,
}: {
  category?: Category;
  categories: Category[];
  onSubmit: (data: any) => void;
  onDelete?: (id: number) => void;
}) {
  const isNew = !category?.id;

  const [name,          setName]          = useState(category?.name  || '');
  const [type,          setType]          = useState<'income' | 'expense' | 'both'>(category?.type  || 'expense');
  const [icon,          setIcon]          = useState(category?.icon  || '📦');
  const [color,         setColor]         = useState(category?.color || '#4F75FF');
  const [parentId,      setParentId]      = useState<number | null>(category?.parent_id ?? null);
  const setShowDeleteConfirm = useAppStore(s => s.setShowDeleteConfirm);

  const selfId           = category?.id;
  const availableParents = categories.filter((c) => c.id !== selfId && c.parent_id === null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ id: category?.id || undefined, name: name.trim(), type, icon, color, parent_id: parentId });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[72vh] overflow-y-auto pr-1 custom-scrollbar">

      <div className="flex items-center gap-4 p-5 rounded-[28px] border border-slate-100 dark:border-white/5 shadow-sm" style={{ backgroundColor: color + '08' }}>
        <div
          className="w-16 h-16 rounded-[22px] flex items-center justify-center text-3xl flex-shrink-0 shadow-sm"
          style={{ backgroundColor: color + '15', border: `2px solid ${color}33` }}
        >
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-xl text-slate-900 dark:text-white truncate tracking-tight">{name || 'Нова категория'}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={cn("px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-tighter border border-slate-100 dark:border-white/5", TYPE_BADGE[type].bg, TYPE_BADGE[type].text)}>
              {TYPE_BADGE[type].label}
            </span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
              {parentId ? `под ${categories.find((c) => c.id === parentId)?.name ?? ''}` : 'Основна категория'}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Име на категорията</label>
        <input
          type="text" required autoFocus
          className="w-full p-5 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white rounded-[24px] border-none focus:ring-2 focus:ring-[#4F75FF]/20 font-bold placeholder:text-slate-400 dark:placeholder:text-slate-700 transition-all"
          placeholder="напр. Домашни любимци"
          value={name} onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Принадлежи към</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button" onClick={() => setParentId(null)}
            className={cn('px-4 py-2.5 rounded-xl text-xs font-black transition-all border',
              parentId === null 
                ? 'bg-[#4F75FF] text-white border-[#4F75FF] shadow-lg' 
                : 'bg-slate-50 dark:bg-white/5 text-slate-400 border-slate-100 dark:border-white/5 hover:border-slate-200 dark:hover:border-white/10')}
          >
            🌐 Основна
          </button>
          {availableParents.map((p) => (
            <button
              key={p.id} type="button" onClick={() => setParentId(p.id)}
              className={cn('px-4 py-2.5 rounded-xl text-xs font-black transition-all border',
                parentId === p.id 
                  ? 'bg-[#4F75FF] text-white border-[#4F75FF] shadow-lg' 
                  : 'bg-slate-50 dark:bg-white/5 text-slate-400 border-slate-100 dark:border-white/5 hover:border-slate-200 dark:hover:border-white/10')}
            >
              {p.icon} {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Тип трансакции</label>
        <div className="grid grid-cols-3 gap-2">
          {([['expense', '📤 Разход'], ['income', '📥 Приход'], ['both', '↔️ И двете']] as const).map(([val, label]) => (
            <button
              key={val} type="button" onClick={() => setType(val)}
              className={cn('p-4 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all border',
                type === val 
                  ? 'bg-[#4F75FF] text-white border-[#4F75FF] shadow-lg' 
                  : 'bg-slate-50 dark:bg-white/5 text-slate-400 border-slate-100 dark:border-white/5 hover:border-slate-200 dark:hover:border-white/10')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Икона</label>
        <div className="grid grid-cols-8 gap-1 p-3 bg-slate-50 dark:bg-white/5 rounded-[24px] max-h-32 overflow-y-auto custom-scrollbar">
          {CATEGORY_ICONS.map((i) => (
            <button
              key={i} type="button" onClick={() => setIcon(i)}
              className={cn('w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all',
                icon === i ? 'bg-[#4F75FF] scale-110 shadow-lg' : 'hover:bg-slate-200 dark:hover:bg-white/10')}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Цвят</label>
        <div className="flex flex-wrap gap-2 p-3 bg-slate-50 dark:bg-white/5 rounded-[24px]">
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c} type="button" onClick={() => setColor(c)}
              className={cn('w-9 h-9 rounded-xl transition-all',
                color === c ? 'scale-125 shadow-lg ring-2 ring-white ring-offset-2 ring-offset-white dark:ring-offset-[#151921]' : 'hover:scale-110')}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-6">
        {!isNew && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(category!.id)}
            className="flex-1 py-5 bg-rose-500/10 text-rose-500 font-black uppercase tracking-widest text-[10px] rounded-[24px] hover:bg-rose-500/20 transition-all border border-rose-500/20"
          >
            Изтрий
          </button>
        )}
        <button
          type="submit"
          className="flex-[2] py-5 bg-app-gradient text-white font-black uppercase tracking-widest text-[10px] rounded-[24px] shadow-xl active:scale-[0.98] transition-all"
        >
          {isNew ? 'Запази категорията' : 'Обнови категорията'}
        </button>
      </div>
    </form>
  );
}

// ── CategoryModal ─────────────────────────────────────────────────────────────

export function CategoryModal({
  open,
  category,
  categories,
  onClose,
  onSubmit,
  onDelete,
}: {
  open: boolean;
  category?: Category;
  categories: Category[];
  onClose: () => void;
  onSubmit: (data: any) => void;
  onDelete?: (id: number) => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-[450px] bg-white dark:bg-slate-900 rounded-t-[40px] p-8 pb-32 shadow-2xl border-t border-slate-100 dark:border-white/5"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-widest">
                {category?.id ? 'Редактирай' : 'Нова категория'}
              </h2>
              <button onClick={onClose} className="p-2 bg-slate-100 dark:bg-white/5 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <CategoryForm
              category={category}
              categories={categories}
              onSubmit={onSubmit}
              onDelete={onDelete}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ── CategoriesPage ────────────────────────────────────────────────────────────

export function CategoriesPage({
  categories,
  transactions,
  setView,
  onAction,
  onReorder,
  onMove,
}: {
  categories: Category[];
  transactions: Transaction[];
  setView: (view: View) => void;
  onAction: (action: 'add' | 'edit' | 'delete', data?: any) => void;
  onReorder: (ids: number[]) => void;
  onMove: (id: number, newParentId: number | null, siblingIds: number[]) => void;
}) {
  const emptyCategory: Category = { id: 0, name: '', type: 'expense', icon: '📦', color: '#4F75FF', parent_id: null };

  const [modal, setModal] = useState<{ open: boolean; category?: Category }>({ open: false });
  const setShowDeleteConfirm = useAppStore(s => s.setShowDeleteConfirm);

  const openAdd  = (parentId: number | null) =>
    setModal({ open: true, category: { ...emptyCategory, parent_id: parentId } as any });
  const openEdit = (cat: Category) =>
    setModal({ open: true, category: cat });
  const closeModal = () => setModal({ open: false });

  const handleSubmit = (data: any) => {
    onAction(modal.category?.id ? 'edit' : 'add', data);
    closeModal();
  };

  const handleDelete = (id: number) => {
    setShowDeleteConfirm({ open: true, type: 'category', id });
    closeModal();
  };

  return (
    <div className="min-h-screen p-0">
      <motion.div
        key="categories"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="space-y-4"
      >
        <CategoriesTree
          categories={categories}
          transactions={transactions}
          onAdd={openAdd}
          onEdit={openEdit}
          onReorder={onReorder}
          onMove={onMove}
        />

        <button
          onClick={() => openAdd(null)}
          className="w-full py-6 border-2 border-dashed border-blue-500/30 rounded-[32px] text-blue-500 font-black uppercase tracking-widest text-xs hover:bg-blue-500/5 transition-all flex items-center justify-center gap-3"
        >
          <Plus size={20} /> Добави основна категория
        </button>
      </motion.div>

      <CategoryModal
        open={modal.open}
        category={modal.category}
        categories={categories}
        onClose={closeModal}
        onSubmit={handleSubmit}
        onDelete={modal.category?.id ? handleDelete : undefined}
      />
    </div>
  );
}
