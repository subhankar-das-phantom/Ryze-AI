import { useMemo } from 'react';
import { COMPONENT_REGISTRY } from './ui/registry';
import './LivePreview.css';

/**
 * LivePreview — Schema-driven renderer.
 * Does NOT eval arbitrary code.
 * Maps plannerOutput.components[] → real React components from COMPONENT_REGISTRY.
 * Guarantees determinism and safety by construction.
 */
export default function LivePreview({ plan }) {
  const rendered = useMemo(() => {
    if (!plan || !plan.components || plan.components.length === 0) return null;

    try {
      return renderPlan(plan);
    } catch (err) {
      return { error: err.message };
    }
  }, [plan]);

  if (!plan) {
    return (
      <div className="live-preview">
        <div className="live-preview__header">
          <span className="live-preview__title">Live Preview</span>
        </div>
        <div className="live-preview__empty">
          <div className="live-preview__empty-icon">◇</div>
          <div className="live-preview__empty-text">
            Preview will render here.<br />
            Schema-driven — guaranteed deterministic.
          </div>
        </div>
      </div>
    );
  }

  if (rendered?.error) {
    return (
      <div className="live-preview">
        <div className="live-preview__header">
          <span className="live-preview__title">Live Preview</span>
        </div>
        <div className="live-preview__error">
          Render error: {rendered.error}
        </div>
      </div>
    );
  }

  return (
    <div className="live-preview">
      <div className="live-preview__header">
        <span className="live-preview__title">Live Preview</span>
        <div className="live-preview__status">
          <span className="live-preview__status-dot" />
          Schema-driven
        </div>
      </div>
      <div className="live-preview__content">
        {rendered}
      </div>
    </div>
  );
}

/**
 * Render a plan into React elements using the component registry.
 */
function renderPlan(plan) {
  const { layout, components } = plan;

  // Group components by slot
  const slots = { header: [], sidebar: [], main: [], footer: [] };
  for (const comp of components) {
    const slot = comp.slot || 'main';
    if (!slots[slot]) slots[slot] = [];
    slots[slot].push(comp);
  }

  // Choose layout based on plan
  if (layout === 'sidebar-layout' || layout === 'dashboard') {
    return (
      <div className="generated-layout">
        {slots.header.map(c => renderComponent(c))}
        <div className="generated-body">
          {slots.sidebar.map(c => renderComponent(c))}
          <main className="generated-main">
            {hasGridItems(slots.main) ? renderWithGrid(slots.main) : slots.main.map(c => renderComponent(c))}
          </main>
        </div>
        {slots.footer.map(c => renderComponent(c))}
      </div>
    );
  }

  // Two-column layout
  if (layout === 'two-column') {
    return (
      <div className="generated-layout">
        {slots.header.map(c => renderComponent(c))}
        <main className="generated-main">
          <div className="generated-grid">
            {slots.main.map(c => renderComponent(c))}
          </div>
        </main>
        {slots.footer.map(c => renderComponent(c))}
      </div>
    );
  }

  // Default: single column
  return (
    <div className="generated-layout">
      {slots.header.map(c => renderComponent(c))}
      <main className="generated-main">
        {slots.main.map(c => renderComponent(c))}
      </main>
      {slots.footer.map(c => renderComponent(c))}
    </div>
  );
}

/**
 * Render a single component from the registry.
 */
function renderComponent(comp) {
  const entry = COMPONENT_REGISTRY[comp.type];
  if (!entry) {
    return <div key={comp.id} className="live-preview__error">Unknown component: {comp.type}</div>;
  }

  const Component = entry.component;
  const props = { ...comp.props };

  // Filter to only allowed props
  const filteredProps = {};
  for (const key of entry.allowedProps) {
    if (key in props) {
      filteredProps[key] = props[key];
    }
  }

  // For Card component, map children from props
  if (comp.type === 'Card' && props.children) {
    return (
      <Component key={comp.id} {...filteredProps}>
        {props.children}
      </Component>
    );
  }

  // For Modal component, map children from props
  if (comp.type === 'Modal' && props.children) {
    return (
      <Component key={comp.id} {...filteredProps} isOpen={true}>
        {props.children}
      </Component>
    );
  }

  return <Component key={comp.id} {...filteredProps} />;
}

/**
 * Check if main slot has Card components that should be in a grid.
 */
function hasGridItems(components) {
  const cards = components.filter(c => c.type === 'Card');
  return cards.length >= 2;
}

/**
 * Render main slot with automatic grid for Cards and flow for others.
 */
function renderWithGrid(components) {
  const groups = [];
  let currentCards = [];

  for (const comp of components) {
    if (comp.type === 'Card') {
      currentCards.push(comp);
    } else {
      if (currentCards.length > 0) {
        groups.push({ type: 'grid', items: currentCards });
        currentCards = [];
      }
      groups.push({ type: 'single', item: comp });
    }
  }
  if (currentCards.length > 0) {
    groups.push({ type: 'grid', items: currentCards });
  }

  return groups.map((group, i) => {
    if (group.type === 'grid') {
      return (
        <div key={`grid-${i}`} className="generated-grid">
          {group.items.map(c => renderComponent(c))}
        </div>
      );
    }
    return renderComponent(group.item);
  });
}
