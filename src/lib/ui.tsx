import type { CSSProperties, ReactNode } from 'react';
import { forwardRef } from 'react';
import { ChevronLeft, ChevronRight, Filter, Search, Slash } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { BranchRecord, DeviceRecord, IncidentRecord, AlertRecord, SessionRecord, PrivilegedAccountRecord } from './mockData';
import { MapContainer, TileLayer, CircleMarker, Tooltip as LeafletTooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US').format(value);
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export type SeverityTone = 'critical' | 'high' | 'medium' | 'low' | 'info' | 'success' | 'primary' | 'warning';

export function toneForSeverity(severity: string): SeverityTone {
  const normalized = severity.toLowerCase();
  if (normalized.includes('critical')) return 'critical';
  if (normalized.includes('high')) return 'high';
  if (normalized.includes('medium') || normalized.includes('moderate') || normalized.includes('elevated')) return 'medium';
  if (normalized.includes('low')) return 'low';
  if (normalized.includes('success') || normalized.includes('healthy') || normalized.includes('normal')) return 'success';
  if (normalized.includes('warning') || normalized.includes('attention') || normalized.includes('suspicious')) return 'warning';
  return 'info';
}

export function toneClass(tone: SeverityTone) {
  return `tone-${tone}`;
}

export function getBranchTone(status: BranchRecord['status']) {
  return toneForSeverity(status);
}

export function Card({ className, children, onClick, interactive = false }: { className?: string; children: ReactNode; onClick?: () => void; interactive?: boolean }) {
  return (
    <section className={cn('card', interactive && 'card-interactive', className)} onClick={onClick}>
      {children}
    </section>
  );
}

export function CardHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card-header">
      <div>
        <h3>{title}</h3>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {action ? <div className="card-header-action">{action}</div> : null}
    </div>
  );
}

export function SectionTitle({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function Badge({ children, tone = 'info', compact = false }: { children: ReactNode; tone?: SeverityTone; compact?: boolean }) {
  return <span className={cn('badge', toneClass(tone), compact && 'badge-compact')}>{children}</span>;
}

export function Button({ children, onClick, tone = 'secondary', icon, className, type = 'button' }: { children: ReactNode; onClick?: () => void; tone?: 'primary' | 'secondary' | 'ghost' | 'danger'; icon?: ReactNode; className?: string; type?: 'button' | 'submit' | 'reset' }) {
  return (
    <button type={type} className={cn('button', `button-${tone}`, className)} onClick={onClick}>
      {icon ? <span className="button-icon">{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
}

export function IconButton({ children, onClick, active = false, label, className }: { children: ReactNode; onClick?: () => void; active?: boolean; label: string; className?: string }) {
  return (
    <button aria-label={label} className={cn('icon-button', active && 'icon-button-active', className)} onClick={onClick}>
      {children}
    </button>
  );
}

export const Input = forwardRef<HTMLInputElement, { value: string; onChange: (value: string) => void; placeholder?: string; className?: string; rightIcon?: ReactNode }>(function Input({ value, onChange, placeholder, className, rightIcon }, ref) {
  return (
    <label className={cn('input-shell', className)}>
      <Search size={18} />
      <input ref={ref} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {rightIcon ? <span className="input-right">{rightIcon}</span> : null}
    </label>
  );
});

export function Select({ value, onChange, options, className }: { value: string; onChange: (value: string) => void; options: string[]; className?: string }) {
  return (
    <label className={cn('select-shell', className)}>
      <Filter size={16} />
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="all">All</option>
        {options.map((option) => (
          <option value={option} key={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function MetricCard({ title, value, delta, tone = 'info', icon, onClick, subtitle }: { title: string; value: string | number; delta?: string; tone?: SeverityTone; icon?: ReactNode; onClick?: () => void; subtitle?: string }) {
  return (
    <Card className="metric-card" interactive={Boolean(onClick)} onClick={onClick}>
      <div className={cn('metric-accent', toneClass(tone))} />
      <div className="metric-top">
        <div>
          <p>{title}</p>
          {subtitle ? <span>{subtitle}</span> : null}
        </div>
        {icon ? <div className="metric-icon">{icon}</div> : null}
      </div>
      <div className="metric-value-row">
        <strong>{value}</strong>
        {delta ? <span className={cn('metric-delta', toneClass(tone))}>{delta}</span> : null}
      </div>
    </Card>
  );
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Slash size={22} />
      </div>
      <h4>{title}</h4>
      <p>{message}</p>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-line skeleton-line-lg" />
      <div className="skeleton-line" />
      <div className="skeleton-line skeleton-line-short" />
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }, (_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}

export function Drawer({ open, title, subtitle, onClose, children, width = '45%' }: { open: boolean; title: ReactNode; subtitle?: ReactNode; onClose: () => void; children: ReactNode; width?: string }) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" style={{ '--drawer-width': width } as CSSProperties} onClick={(event) => event.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3>{title}</h3>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <IconButton label="Close drawer" onClick={onClose}>
            <ChevronLeft size={18} />
          </IconButton>
        </div>
        <div className="drawer-content">{children}</div>
      </aside>
    </div>
  );
}

export function TableShell({ title, subtitle, children, actions }: { title: ReactNode; subtitle?: ReactNode; children: ReactNode; actions?: ReactNode }) {
  return (
    <Card className="table-shell">
      <CardHeader title={title} subtitle={subtitle} action={actions} />
      {children}
    </Card>
  );
}

export type TableColumn<T> = {
  key: keyof T & string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  render?: (row: T) => ReactNode;
};

function valueForSort(row: Record<string, unknown>, key: string) {
  const value = row[key];
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    return value;
  }
  return '';
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  onRowClick,
  pageSize = 6,
  searchValue = '',
  searchKeys,
  emptyTitle = 'No data',
  emptyMessage = 'There is no content for the current filters.',
  rowActions,
  selectedIds,
  onSelectionChange
}: {
  rows: T[];
  columns: TableColumn<T>[];
  onRowClick?: (row: T) => void;
  pageSize?: number;
  searchValue?: string;
  searchKeys?: Array<keyof T & string>;
  emptyTitle?: string;
  emptyMessage?: string;
  rowActions?: Array<{ label: string; onClick: (row: T) => void; tone?: 'primary' | 'secondary' | 'ghost' | 'danger' }>;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
}) {
  const [sortKey, setSortKey] = useState<string | null>(columns.find((column) => column.sortable)?.key ?? null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const filteredRows = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    let data = [...rows];
    if (q) {
      data = data.filter((row) => {
        const values = searchKeys?.length ? searchKeys.map((key) => String(row[key] ?? '')) : Object.values(row).map((value) => String(value ?? ''));
        return values.some((value) => value.toLowerCase().includes(q));
      });
    }
    if (sortKey) {
      data.sort((left, right) => {
        const leftValue = valueForSort(left as Record<string, unknown>, sortKey);
        const rightValue = valueForSort(right as Record<string, unknown>, sortKey);
        if (leftValue < rightValue) return sortDirection === 'asc' ? -1 : 1;
        if (leftValue > rightValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return data;
  }, [rows, searchKeys, searchValue, sortDirection, sortKey]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  if (!filteredRows.length) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  const onSort = (column: TableColumn<T>) => {
    if (!column.sortable) {
      return;
    }
    if (sortKey === column.key) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(column.key);
      setSortDirection('desc');
    }
  };

  return (
    <div className="table-shell-wrap">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {onSelectionChange ? <th className="selection-column" /> : null}
              {columns.map((column) => (
                <th key={column.key} style={{ width: column.width }} className={cn(column.sortable && 'sortable', column.align && `align-${column.align}`)} onClick={() => onSort(column)}>
                  <span>{column.label}</span>
                  {column.sortable && sortKey === column.key ? <ChevronRight size={14} className={sortDirection === 'asc' ? 'sort-asc' : 'sort-desc'} /> : null}
                </th>
              ))}
              {rowActions?.length ? <th className="actions-column">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {currentRows.map((row) => {
              const isSelected = selectedIds?.includes(row.id);
              return (
                <tr key={row.id} className={cn(onRowClick && 'clickable-row', isSelected && 'row-selected')} onClick={() => onRowClick?.(row)}>
                  {onSelectionChange ? (
                    <td className="selection-column" onClick={(event) => event.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={Boolean(isSelected)}
                        onChange={(event) => {
                          const next = new Set(selectedIds ?? []);
                          if (event.target.checked) {
                            next.add(row.id);
                          } else {
                            next.delete(row.id);
                          }
                          onSelectionChange(Array.from(next));
                        }}
                      />
                    </td>
                  ) : null}
                  {columns.map((column) => (
                    <td key={column.key} className={cn(column.align && `align-${column.align}`)}>
                      {column.render ? column.render(row) : String(row[column.key] ?? '—')}
                    </td>
                  ))}
                  {rowActions?.length ? (
                    <td onClick={(event) => event.stopPropagation()}>
                      <div className="row-actions">
                        {rowActions.map((action) => (
                          <Button key={action.label} tone={action.tone ?? 'ghost'} onClick={() => action.onClick(row)}>
                            {action.label}
                          </Button>
                        ))}
                      </div>
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="pagination-bar">
        <span>
          Showing {Math.min((page - 1) * pageSize + 1, filteredRows.length)}-{Math.min(page * pageSize, filteredRows.length)} of {filteredRows.length}
        </span>
        <div className="pagination-controls">
          <IconButton label="Previous page" onClick={() => setPage((current) => clamp(current - 1, 1, totalPages))}>
            <ChevronLeft size={16} />
          </IconButton>
          <span className="pagination-page">
            {page} / {totalPages}
          </span>
          <IconButton label="Next page" onClick={() => setPage((current) => clamp(current + 1, 1, totalPages))}>
            <ChevronRight size={16} />
          </IconButton>
        </div>
      </div>
    </div>
  );
}

export function RiskGauge({ value, label = 'Risk', compact = false }: { value: number; label?: string; compact?: boolean }) {
  const percent = clamp(value, 0, 100);
  const stroke = percent > 80 ? 'var(--critical)' : percent > 60 ? 'var(--high)' : percent > 40 ? 'var(--warning)' : percent > 20 ? 'var(--low)' : 'var(--success)';
  const radius = compact ? 38 : 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;
  return (
    <div className={cn('gauge', compact && 'gauge-compact')}>
      <svg viewBox="0 0 120 120" aria-label={label}>
        <circle cx="60" cy="60" r={radius} className="gauge-track" />
        <circle cx="60" cy="60" r={radius} className="gauge-value" stroke={stroke} strokeDasharray={circumference} strokeDashoffset={dashOffset} />
      </svg>
      <div className="gauge-content">
        <strong>{percent}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

export function BarChart({ data, height = 180 }: { data: Array<{ label: string; value: number }>; height?: number }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  const steps = 4;
  const yLabels = Array.from({ length: steps + 1 }, (_, i) => Math.round((max / steps) * (steps - i)));
  return (
    <div className="chart-with-axis" style={{ height: height + 28 }}>
      <div className="chart-y-axis">
        {yLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="chart-body">
        <div className="chart chart-bar" style={{ height }}>
          {data.map((item) => (
            <div key={item.label} className="chart-bar-column">
              <div className="chart-bar-track">
                <div className="chart-bar-fill" style={{ height: `${(item.value / max) * 100}%` }}>
                  <span className="chart-bar-value">{item.value}</span>
                </div>
              </div>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LineChart({ data, height = 180, fill = true }: { data: number[]; height?: number; fill?: boolean }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const points = data.map((value, index) => `${(index / Math.max(data.length - 1, 1)) * 100},${100 - ((value - min) / range) * 90 - 5}`).join(' ');
  const steps = 4;
  const yLabels = Array.from({ length: steps + 1 }, (_, i) => Math.round(max - ((max - min) / steps) * i));
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const xLabels = data.map((_, i) => months[i % 12]);
  return (
    <div className="chart-with-axis" style={{ height: height + 28 }}>
      <div className="chart-y-axis">
        {yLabels.map((label, i) => (
          <span key={`y-${i}`}>{label}</span>
        ))}
      </div>
      <div className="chart-body">
        <div className="chart chart-line" style={{ height }}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {fill ? <polygon points={`0,100 ${points} 100,100`} className="chart-area-fill" /> : null}
            <polyline points={points} className="chart-line-path" />
          </svg>
        </div>
        <div className="chart-x-axis">
          {xLabels.map((label, i) => (
            <span key={`x-${i}`}>{label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DonutChart({ data, size = 180 }: { data: Array<{ label: string; value: number }>; size?: number }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let current = 0;
  return (
    <div className="donut-chart" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="40" className="donut-track" />
        {data.map((item, index) => {
          const radius = 40;
          const circumference = 2 * Math.PI * radius;
          const value = (item.value / total) * circumference;
          const dashArray = `${value} ${circumference - value}`;
          const offset = circumference - current - value;
          current += value;
          return <circle key={item.label} cx="60" cy="60" r={radius} className={`donut-segment donut-segment-${index % 5}`} strokeDasharray={dashArray} strokeDashoffset={offset} />;
        })}
      </svg>
      <div className="donut-center">
        <strong>{total}</strong>
        <span>Items</span>
      </div>
      <div className="donut-legend">
        {data.map((item, index) => (
          <div key={item.label}>
            <i className={`legend-dot legend-dot-${index % 5}`} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Heatmap({ data }: { data: Array<{ row: string; cells: number[] }> }) {
  const max = Math.max(...data.flatMap((item) => item.cells), 1);
  const dayHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const getHeatColor = (value: number) => {
    const ratio = value / max;
    if (ratio < 0.3) return { bg: 'rgba(74, 222, 128, 0.25)', border: 'rgba(74, 222, 128, 0.15)', color: '#86efac' };
    if (ratio < 0.5) return { bg: 'rgba(250, 204, 21, 0.25)', border: 'rgba(250, 204, 21, 0.15)', color: '#fde68a' };
    if (ratio < 0.75) return { bg: 'rgba(255, 107, 53, 0.3)', border: 'rgba(255, 107, 53, 0.15)', color: '#ffc1a5' };
    return { bg: 'rgba(239, 68, 68, 0.35)', border: 'rgba(239, 68, 68, 0.18)', color: '#fca5a5' };
  };
  return (
    <div className="heatmap-grid">
      <div className="heatmap-row heatmap-header">
        <span className="heatmap-row-label" />
        <div className="heatmap-cells">
          {dayHeaders.map((day) => (
            <span key={day} className="heatmap-col-label">{day}</span>
          ))}
        </div>
      </div>
      {data.map((row) => (
        <div key={row.row} className="heatmap-row">
          <span className="heatmap-row-label">{row.row}</span>
          <div className="heatmap-cells">
            {row.cells.map((cell, index) => {
              const colors = getHeatColor(cell);
              return (
                <div
                  key={`${row.row}-${index}`}
                  className="heatmap-cell"
                  style={{ background: colors.bg, borderColor: colors.border, color: colors.color }}
                  title={`${row.row} — ${dayHeaders[index]}: ${cell} events`}
                >
                  {cell}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div className="heatmap-legend">
        <span>Low</span>
        <div className="heatmap-legend-bar" />
        <span>High</span>
      </div>
    </div>
  );
}

export function Timeline({ events }: { events: Array<{ title: string; subtitle?: string; tone?: SeverityTone; time?: string }> }) {
  return (
    <div className="timeline">
      {events.map((event, index) => (
        <div key={`${event.title}-${index}`} className="timeline-item">
          <div className={cn('timeline-node', toneClass(event.tone ?? 'info'))} />
          <div className="timeline-content">
            <div className="timeline-top">
              <strong>{event.title}</strong>
              {event.time ? <span>{event.time}</span> : null}
            </div>
            {event.subtitle ? <p>{event.subtitle}</p> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function LiveFeed({ items, autoScroll = false }: { items: Array<{ id: string; time: string; severity: string; event: string; user: string; branch: string; device: string; status: string }>; autoScroll?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!autoScroll || !containerRef.current) {
      return;
    }
    const node = containerRef.current;
    const timer = window.setInterval(() => {
      const nearBottom = node.scrollHeight - node.scrollTop - node.clientHeight < 24;
      if (nearBottom) {
        node.scrollTop = node.scrollHeight;
      }
    }, 2200);
    return () => window.clearInterval(timer);
  }, [autoScroll, items.length]);

  return (
    <div ref={containerRef} className={cn('live-feed', autoScroll && 'live-feed-autoscroll')}>
      {items.map((item) => (
        <div key={item.id} className="live-feed-item">
          <Badge tone={toneForSeverity(item.severity)} compact>
            {item.severity}
          </Badge>
          <div>
            <strong>{item.event}</strong>
            <p>
              {item.user} • {item.branch} • {item.device}
            </p>
          </div>
          <span>{item.time}</span>
        </div>
      ))}
    </div>
  );
}

export function BranchMap({ branches, onBranchClick }: { branches: BranchRecord[]; onBranchClick: (branch: BranchRecord) => void }) {
  // Center roughly on India
  const center: [number, number] = [22.0, 79.0];

  return (
    <div className="map-shell" style={{ height: '100%', minHeight: '400px' }}>
      <MapContainer
        center={center}
        zoom={4.5}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%', background: '#0a0a0a' }}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        {branches.map((branch) => {
          let color = '#34d399'; // green for normal
          if (branch.status === 'Suspicious') color = '#fbbf24'; // yellow
          if (branch.status === 'High') color = '#f97316'; // orange
          if (branch.status === 'Critical') color = '#ef4444'; // red

          return (
            <CircleMarker
              key={branch.id}
              center={[branch.marker.lat, branch.marker.lng]}
              radius={6}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.8, weight: 2 }}
              eventHandlers={{
                click: () => onBranchClick(branch),
              }}
            >
              <LeafletTooltip direction="auto" offset={[0, -10]} opacity={1} className="leaflet-custom-tooltip">
                <div className="map-tooltip-content">
                  <strong>{branch.name}</strong>
                  <p>{branch.code}</p>
                  <div>
                    <span>City</span>
                    <strong>{branch.city}</strong>
                  </div>
                  <div>
                    <span>Threats</span>
                    <strong>{branch.threatCount}</strong>
                  </div>
                  <div>
                    <span>Risk</span>
                    <strong>{branch.riskScore}</strong>
                  </div>
                  <div>
                    <span>Employees</span>
                    <strong>{branch.employeesOnline}</strong>
                  </div>
                </div>
              </LeafletTooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}

export function NodeGraph({ nodes, links, onNodeClick }: { nodes: Array<{ label: string; x: number; y: number }>; links: Array<[number, number]>; onNodeClick?: (label: string) => void }) {
  return (
    <div className="node-graph">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="node-graph-links">
        {links.map(([from, to], index) => {
          const source = nodes[from];
          const target = nodes[to];
          return <line key={index} x1={source.x} y1={source.y} x2={target.x} y2={target.y} />;
        })}
      </svg>
      {nodes.map((node) => (
        <button type="button" key={node.label} className="graph-node" style={{ left: `${node.x}%`, top: `${node.y}%` }} onClick={() => onNodeClick?.(node.label)}>
          {node.label}
        </button>
      ))}
    </div>
  );
}

export function Paginator({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (page: number) => void }) {
  return (
    <div className="pagination-controls">
      <IconButton label="Previous page" onClick={() => onPageChange(clamp(page - 1, 1, totalPages))}>
        <ChevronLeft size={16} />
      </IconButton>
      <span className="pagination-page">
        {page} / {totalPages}
      </span>
      <IconButton label="Next page" onClick={() => onPageChange(clamp(page + 1, 1, totalPages))}>
        <ChevronRight size={16} />
      </IconButton>
    </div>
  );
}

export function TableCaption({ children }: { children: ReactNode }) {
  return <p className="table-caption">{children}</p>;
}

export type DatasetRow = AlertRecord | IncidentRecord | DeviceRecord | SessionRecord | PrivilegedAccountRecord | BranchRecord;
