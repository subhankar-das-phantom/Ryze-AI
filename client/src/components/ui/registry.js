import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
import Card from './Card.jsx';
import Button from './Button.jsx';
import Input from './Input.jsx';
import Table from './Table.jsx';
import Modal from './Modal.jsx';
import Chart from './Chart.jsx';

/**
 * COMPONENT_REGISTRY — Single source of truth for all allowed UI components.
 * The AI may ONLY use components listed here.
 * Component implementations and styles are LOCKED and must never change.
 */
export const COMPONENT_REGISTRY = {
  Navbar: {
    component: Navbar,
    allowedProps: ['title', 'links', 'sticky'],
    description: 'Top navigation bar with title and links',
  },
  Sidebar: {
    component: Sidebar,
    allowedProps: ['items', 'collapsed', 'activeItem'],
    description: 'Vertical navigation sidebar with menu items',
  },
  Card: {
    component: Card,
    allowedProps: ['title', 'children', 'footer', 'variant'],
    description: 'Content container with title, body, and footer',
  },
  Button: {
    component: Button,
    allowedProps: ['label', 'variant', 'size', 'onClick', 'disabled'],
    description: 'Clickable button with variants: primary, secondary, danger, ghost',
  },
  Input: {
    component: Input,
    allowedProps: ['label', 'placeholder', 'type', 'value', 'onChange', 'error'],
    description: 'Text input field with label and error state',
  },
  Table: {
    component: Table,
    allowedProps: ['columns', 'rows', 'striped'],
    description: 'Data table with columns and rows',
  },
  Modal: {
    component: Modal,
    allowedProps: ['title', 'isOpen', 'onClose', 'children'],
    description: 'Overlay dialog with title and content',
  },
  Chart: {
    component: Chart,
    allowedProps: ['type', 'data', 'title', 'height'],
    description: 'Data visualization: bar, line, or pie chart',
  },
};

/** Whitelist of component names — used for validation */
export const ALLOWED_COMPONENTS = Object.keys(COMPONENT_REGISTRY);

/** Get component info by name (case-sensitive) */
export function getComponent(name) {
  return COMPONENT_REGISTRY[name] || null;
}

/** Validate that a component name is in the whitelist */
export function isAllowedComponent(name) {
  return ALLOWED_COMPONENTS.includes(name);
}
