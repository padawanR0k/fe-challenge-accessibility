import 'modern-normalize';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ModalFormPage from './ModalFormPage';
import { OverlayProvider } from 'overlay-kit';
import { MantineProvider, MantineThemeProvider } from '@mantine/core';
import '@mantine/core/styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider>
      <MantineThemeProvider>
        <OverlayProvider>
          <ModalFormPage />
        </OverlayProvider>
      </MantineThemeProvider>
    </MantineProvider>
  </StrictMode>,
);
