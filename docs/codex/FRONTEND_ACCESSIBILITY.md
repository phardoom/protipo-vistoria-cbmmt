# Frontend - Accessibility

## Visão Geral

O sistema de acessibilidade do frontend é responsável por tornar a aplicação React acessível para usuários com deficiências. Ele implementa estratégias de acessibilidade, suporte a tecnologias assistivas e conformidade com padrões WCAG para garantir uma experiência inclusiva para todos os usuários.

## Estratégias de Acessibilidade

### 1. Navegação por Teclado

**Responsabilidade:** Sistema de navegação por teclado acessível.

**Implementação:**
```typescript
// src/accessibility/keyboardNavigation.ts
export interface KeyboardNavigationConfig {
  enableTabNavigation: boolean;
  enableArrowNavigation: boolean;
  enableEnterActivation: boolean;
  enableEscapeExit: boolean;
  enableSpaceActivation: boolean;
  enableHomeEndNavigation: boolean;
  enablePageUpDownNavigation: boolean;
  enableFocusManagement: boolean;
  enableFocusTrap: boolean;
  enableFocusVisible: boolean;
}

export interface FocusableElement {
  element: HTMLElement;
  tabIndex: number;
  role: string;
  label: string;
  description?: string;
  keyboardShortcut?: string;
}

export class KeyboardNavigationManager {
  private static instance: KeyboardNavigationManager;
  private config: KeyboardNavigationConfig;
  private focusableElements: FocusableElement[];
  private currentFocusIndex: number;
  private focusTrapStack: HTMLElement[];
  
  static getInstance(): KeyboardNavigationManager {
    if (!KeyboardNavigationManager.instance) {
      KeyboardNavigationManager.instance = new KeyboardNavigationManager();
    }
    return KeyboardNavigationManager.instance;
  }
  
  constructor() {
    this.config = {
      enableTabNavigation: true,
      enableArrowNavigation: true,
      enableEnterActivation: true,
      enableEscapeExit: true,
      enableSpaceActivation: true,
      enableHomeEndNavigation: true,
      enablePageUpDownNavigation: true,
      enableFocusManagement: true,
      enableFocusTrap: true,
      enableFocusVisible: true,
    };
    
    this.focusableElements = [];
    this.currentFocusIndex = -1;
    this.focusTrapStack = [];
  }
  
  // Configurar navegação por teclado
  setConfig(config: Partial<KeyboardNavigationConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar navegação por teclado
  init() {
    this.setupKeyboardEventListeners();
    this.setupFocusManagement();
    this.setupFocusVisible();
  }
  
  // Configurar event listeners de teclado
  private setupKeyboardEventListeners() {
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
    document.addEventListener('keyup', this.handleKeyUp.bind(this));
  }
  
  // Configurar gerenciamento de foco
  private setupFocusManagement() {
    if (!this.config.enableFocusManagement) return;
    
    // Escutar mudanças de foco
    document.addEventListener('focusin', this.handleFocusIn.bind(this));
    document.addEventListener('focusout', this.handleFocusOut.bind(this));
    
    // Escutar mudanças de visibilidade
    document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
  }
  
  // Configurar foco visível
  private setupFocusVisible() {
    if (!this.config.enableFocusVisible) return;
    
    // Adicionar classe CSS para foco visível
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    });
    
    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-navigation');
    });
  }
  
  // Manipular tecla pressionada
  private handleKeyDown(event: KeyboardEvent) {
    const { key, ctrlKey, altKey, shiftKey } = event;
    
    // Ignorar se estiver em input de texto
    if (this.isTextInput(event.target as HTMLElement)) {
      return;
    }
    
    switch (key) {
      case 'Tab':
        if (this.config.enableTabNavigation) {
          this.handleTabNavigation(event, shiftKey);
        }
        break;
      case 'ArrowUp':
      case 'ArrowDown':
      case 'ArrowLeft':
      case 'ArrowRight':
        if (this.config.enableArrowNavigation) {
          this.handleArrowNavigation(event, key);
        }
        break;
      case 'Enter':
        if (this.config.enableEnterActivation) {
          this.handleEnterActivation(event);
        }
        break;
      case 'Escape':
        if (this.config.enableEscapeExit) {
          this.handleEscapeExit(event);
        }
        break;
      case ' ':
        if (this.config.enableSpaceActivation) {
          this.handleSpaceActivation(event);
        }
        break;
      case 'Home':
        if (this.config.enableHomeEndNavigation) {
          this.handleHomeNavigation(event);
        }
        break;
      case 'End':
        if (this.config.enableHomeEndNavigation) {
          this.handleEndNavigation(event);
        }
        break;
      case 'PageUp':
        if (this.config.enablePageUpDownNavigation) {
          this.handlePageUpNavigation(event);
        }
        break;
      case 'PageDown':
        if (this.config.enablePageUpDownNavigation) {
          this.handlePageDownNavigation(event);
        }
        break;
    }
  }
  
  // Manipular tecla solta
  private handleKeyUp(event: KeyboardEvent) {
    // Implementar lógica de tecla solta se necessário
  }
  
  // Manipular foco dentro
  private handleFocusIn(event: FocusEvent) {
    const element = event.target as HTMLElement;
    this.updateFocusIndex(element);
  }
  
  // Manipular foco fora
  private handleFocusOut(event: FocusEvent) {
    // Implementar lógica de foco fora se necessário
  }
  
  // Manipular mudança de visibilidade
  private handleVisibilityChange() {
    if (document.hidden) {
      // Salvar estado de foco
      this.saveFocusState();
    } else {
      // Restaurar estado de foco
      this.restoreFocusState();
    }
  }
  
  // Navegação por Tab
  private handleTabNavigation(event: KeyboardEvent, shiftKey: boolean) {
    event.preventDefault();
    
    const nextIndex = shiftKey ? this.currentFocusIndex - 1 : this.currentFocusIndex + 1;
    const targetIndex = this.wrapIndex(nextIndex);
    
    this.setFocus(targetIndex);
  }
  
  // Navegação por setas
  private handleArrowNavigation(event: KeyboardEvent, direction: string) {
    event.preventDefault();
    
    const nextIndex = this.getNextFocusIndex(direction);
    this.setFocus(nextIndex);
  }
  
  // Ativação por Enter
  private handleEnterActivation(event: KeyboardEvent) {
    const element = event.target as HTMLElement;
    
    if (element.tagName === 'BUTTON' || element.getAttribute('role') === 'button') {
      element.click();
    } else if (element.tagName === 'A') {
      element.click();
    }
  }
  
  // Saída por Escape
  private handleEscapeExit(event: KeyboardEvent) {
    // Fechar modais, dropdowns, etc.
    const modals = document.querySelectorAll('[role="dialog"]');
    modals.forEach(modal => {
      if (modal.getAttribute('aria-hidden') === 'false') {
        const closeButton = modal.querySelector('[aria-label="Fechar"]');
        if (closeButton) {
          (closeButton as HTMLElement).click();
        }
      }
    });
  }
  
  // Ativação por Espaço
  private handleSpaceActivation(event: KeyboardEvent) {
    event.preventDefault();
    
    const element = event.target as HTMLElement;
    
    if (element.tagName === 'BUTTON' || element.getAttribute('role') === 'button') {
      element.click();
    }
  }
  
  // Navegação para início
  private handleHomeNavigation(event: KeyboardEvent) {
    event.preventDefault();
    this.setFocus(0);
  }
  
  // Navegação para fim
  private handleEndNavigation(event: KeyboardEvent) {
    event.preventDefault();
    this.setFocus(this.focusableElements.length - 1);
  }
  
  // Navegação para página anterior
  private handlePageUpNavigation(event: KeyboardEvent) {
    event.preventDefault();
    const pageSize = Math.floor(this.focusableElements.length / 10);
    const nextIndex = Math.max(0, this.currentFocusIndex - pageSize);
    this.setFocus(nextIndex);
  }
  
  // Navegação para próxima página
  private handlePageDownNavigation(event: KeyboardEvent) {
    event.preventDefault();
    const pageSize = Math.floor(this.focusableElements.length / 10);
    const nextIndex = Math.min(this.focusableElements.length - 1, this.currentFocusIndex + pageSize);
    this.setFocus(nextIndex);
  }
  
  // Verificar se é input de texto
  private isTextInput(element: HTMLElement): boolean {
    const tagName = element.tagName.toLowerCase();
    const inputType = (element as HTMLInputElement).type;
    
    return (
      tagName === 'input' ||
      tagName === 'textarea' ||
      tagName === 'select' ||
      element.isContentEditable ||
      element.getAttribute('role') === 'textbox'
    );
  }
  
  // Obter próximo índice de foco
  private getNextFocusIndex(direction: string): number {
    const currentElement = this.focusableElements[this.currentFocusIndex];
    if (!currentElement) return 0;
    
    const rect = currentElement.element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let bestIndex = this.currentFocusIndex;
    let bestDistance = Infinity;
    
    this.focusableElements.forEach((element, index) => {
      if (index === this.currentFocusIndex) return;
      
      const elementRect = element.element.getBoundingClientRect();
      const elementCenterX = elementRect.left + elementRect.width / 2;
      const elementCenterY = elementRect.top + elementRect.height / 2;
      
      let isInDirection = false;
      
      switch (direction) {
        case 'ArrowUp':
          isInDirection = elementCenterY < centerY;
          break;
        case 'ArrowDown':
          isInDirection = elementCenterY > centerY;
          break;
        case 'ArrowLeft':
          isInDirection = elementCenterX < centerX;
          break;
        case 'ArrowRight':
          isInDirection = elementCenterX > centerX;
          break;
      }
      
      if (isInDirection) {
        const distance = Math.sqrt(
          Math.pow(elementCenterX - centerX, 2) + Math.pow(elementCenterY - centerY, 2)
        );
        
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      }
    });
    
    return bestIndex;
  }
  
  // Definir foco
  private setFocus(index: number) {
    if (index < 0 || index >= this.focusableElements.length) return;
    
    this.currentFocusIndex = index;
    const element = this.focusableElements[index].element;
    
    element.focus();
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  
  // Atualizar índice de foco
  private updateFocusIndex(element: HTMLElement) {
    const index = this.focusableElements.findIndex(item => item.element === element);
    if (index !== -1) {
      this.currentFocusIndex = index;
    }
  }
  
  // Envolver índice
  private wrapIndex(index: number): number {
    if (index < 0) return this.focusableElements.length - 1;
    if (index >= this.focusableElements.length) return 0;
    return index;
  }
  
  // Salvar estado de foco
  private saveFocusState() {
    const activeElement = document.activeElement as HTMLElement;
    if (activeElement) {
      sessionStorage.setItem('lastFocusedElement', activeElement.id || activeElement.className);
    }
  }
  
  // Restaurar estado de foco
  private restoreFocusState() {
    const lastFocusedElement = sessionStorage.getItem('lastFocusedElement');
    if (lastFocusedElement) {
      const element = document.getElementById(lastFocusedElement) || 
                    document.querySelector(`.${lastFocusedElement}`);
      if (element) {
        (element as HTMLElement).focus();
      }
    }
  }
  
  // Adicionar elemento focado
  addFocusableElement(element: HTMLElement, options: Partial<FocusableElement> = {}) {
    const focusableElement: FocusableElement = {
      element,
      tabIndex: element.tabIndex || 0,
      role: element.getAttribute('role') || element.tagName.toLowerCase(),
      label: element.getAttribute('aria-label') || element.textContent || '',
      description: element.getAttribute('aria-describedby') || undefined,
      keyboardShortcut: element.getAttribute('accesskey') || undefined,
      ...options,
    };
    
    this.focusableElements.push(focusableElement);
  }
  
  // Remover elemento focado
  removeFocusableElement(element: HTMLElement) {
    this.focusableElements = this.focusableElements.filter(item => item.element !== element);
  }
  
  // Atualizar elementos focados
  updateFocusableElements() {
    this.focusableElements = [];
    
    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[role="button"]',
      '[role="link"]',
      '[role="menuitem"]',
      '[role="tab"]',
      '[role="option"]',
    ];
    
    focusableSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        this.addFocusableElement(element as HTMLElement);
      });
    });
  }
  
  // Obter elementos focados
  getFocusableElements(): FocusableElement[] {
    return [...this.focusableElements];
  }
  
  // Obter elemento focado atual
  getCurrentFocusElement(): FocusableElement | null {
    return this.focusableElements[this.currentFocusIndex] || null;
  }
  
  // Obter estatísticas
  getStats(): {
    totalFocusableElements: number;
    currentFocusIndex: number;
    focusTrapStack: number;
  } {
    return {
      totalFocusableElements: this.focusableElements.length,
      currentFocusIndex: this.currentFocusIndex,
      focusTrapStack: this.focusTrapStack.length,
    };
  }
}
```

### 2. Tecnologias Assistivas

**Responsabilidade:** Suporte a tecnologias assistivas.

**Implementação:**
```typescript
// src/accessibility/assistiveTechnology.ts
export interface AssistiveTechnologyConfig {
  enableScreenReader: boolean;
  enableVoiceControl: boolean;
  enableHighContrast: boolean;
  enableLargeText: boolean;
  enableReducedMotion: boolean;
  enableColorBlindSupport: boolean;
  enableKeyboardNavigation: boolean;
  enableTouchAccessibility: boolean;
}

export interface ScreenReaderAnnouncement {
  message: string;
  priority: 'polite' | 'assertive';
  timeout?: number;
}

export class AssistiveTechnologyManager {
  private static instance: AssistiveTechnologyManager;
  private config: AssistiveTechnologyConfig;
  private announcementQueue: ScreenReaderAnnouncement[];
  private isProcessingQueue: boolean;
  
  static getInstance(): AssistiveTechnologyManager {
    if (!AssistiveTechnologyManager.instance) {
      AssistiveTechnologyManager.instance = new AssistiveTechnologyManager();
    }
    return AssistiveTechnologyManager.instance;
  }
  
  constructor() {
    this.config = {
      enableScreenReader: true,
      enableVoiceControl: true,
      enableHighContrast: true,
      enableLargeText: true,
      enableReducedMotion: true,
      enableColorBlindSupport: true,
      enableKeyboardNavigation: true,
      enableTouchAccessibility: true,
    };
    
    this.announcementQueue = [];
    this.isProcessingQueue = false;
  }
  
  // Configurar tecnologias assistivas
  setConfig(config: Partial<AssistiveTechnologyConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar tecnologias assistivas
  init() {
    this.setupScreenReader();
    this.setupVoiceControl();
    this.setupHighContrast();
    this.setupLargeText();
    this.setupReducedMotion();
    this.setupColorBlindSupport();
    this.setupKeyboardNavigation();
    this.setupTouchAccessibility();
  }
  
  // Configurar leitor de tela
  private setupScreenReader() {
    if (!this.config.enableScreenReader) return;
    
    // Criar região de anúncios
    this.createAnnouncementRegion();
    
    // Escutar mudanças de foco
    document.addEventListener('focusin', this.handleFocusChange.bind(this));
    
    // Escutar mudanças de conteúdo
    const observer = new MutationObserver(this.handleContentChange.bind(this));
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-label', 'aria-describedby', 'aria-expanded', 'aria-selected'],
    });
  }
  
  // Configurar controle por voz
  private setupVoiceControl() {
    if (!this.config.enableVoiceControl) return;
    
    // Verificar suporte a Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      this.setupSpeechRecognition();
    }
  }
  
  // Configurar alto contraste
  private setupHighContrast() {
    if (!this.config.enableHighContrast) return;
    
    // Detectar preferência de alto contraste
    if (window.matchMedia('(prefers-contrast: high)').matches) {
      document.body.classList.add('high-contrast');
    }
    
    // Escutar mudanças de preferência
    window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
      if (e.matches) {
        document.body.classList.add('high-contrast');
      } else {
        document.body.classList.remove('high-contrast');
      }
    });
  }
  
  // Configurar texto grande
  private setupLargeText() {
    if (!this.config.enableLargeText) return;
    
    // Detectar preferência de texto grande
    if (window.matchMedia('(prefers-reduced-data: no-preference)').matches) {
      // Implementar lógica de texto grande
    }
  }
  
  // Configurar movimento reduzido
  private setupReducedMotion() {
    if (!this.config.enableReducedMotion) return;
    
    // Detectar preferência de movimento reduzido
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('reduced-motion');
    }
    
    // Escutar mudanças de preferência
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      if (e.matches) {
        document.body.classList.add('reduced-motion');
      } else {
        document.body.classList.remove('reduced-motion');
      }
    });
  }
  
  // Configurar suporte a daltonismo
  private setupColorBlindSupport() {
    if (!this.config.enableColorBlindSupport) return;
    
    // Detectar tipo de daltonismo
    const colorBlindType = this.detectColorBlindType();
    if (colorBlindType) {
      document.body.classList.add(`colorblind-${colorBlindType}`);
    }
  }
  
  // Configurar navegação por teclado
  private setupKeyboardNavigation() {
    if (!this.config.enableKeyboardNavigation) return;
    
    // Implementar navegação por teclado
    const keyboardManager = KeyboardNavigationManager.getInstance();
    keyboardManager.init();
  }
  
  // Configurar acessibilidade por toque
  private setupTouchAccessibility() {
    if (!this.config.enableTouchAccessibility) return;
    
    // Configurar tamanhos mínimos de toque
    const touchElements = document.querySelectorAll('button, a, input, select, textarea');
    touchElements.forEach(element => {
      const rect = element.getBoundingClientRect();
      if (rect.width < 44 || rect.height < 44) {
        element.classList.add('touch-accessibility');
      }
    });
  }
  
  // Criar região de anúncios
  private createAnnouncementRegion() {
    const region = document.createElement('div');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    region.className = 'sr-only';
    region.id = 'announcement-region';
    document.body.appendChild(region);
  }
  
  // Manipular mudança de foco
  private handleFocusChange(event: FocusEvent) {
    const element = event.target as HTMLElement;
    const label = this.getElementLabel(element);
    
    if (label) {
      this.announce(label, 'polite');
    }
  }
  
  // Manipular mudança de conteúdo
  private handleContentChange(mutations: MutationRecord[]) {
    mutations.forEach(mutation => {
      if (mutation.type === 'attributes') {
        const element = mutation.target as HTMLElement;
        const attributeName = mutation.attributeName;
        
        if (attributeName === 'aria-expanded') {
          const expanded = element.getAttribute('aria-expanded') === 'true';
          this.announce(expanded ? 'Expandido' : 'Recolhido', 'polite');
        } else if (attributeName === 'aria-selected') {
          const selected = element.getAttribute('aria-selected') === 'true';
          this.announce(selected ? 'Selecionado' : 'Desselecionado', 'polite');
        }
      }
    });
  }
  
  // Configurar reconhecimento de fala
  private setupSpeechRecognition() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'pt-BR';
    
    recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1];
      if (result.isFinal) {
        this.handleVoiceCommand(result[0].transcript);
      }
    };
    
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
    };
    
    // Iniciar reconhecimento quando necessário
    document.addEventListener('keydown', (event) => {
      if (event.key === 'F2') {
        recognition.start();
      }
    });
  }
  
  // Manipular comando de voz
  private handleVoiceCommand(transcript: string) {
    const command = transcript.toLowerCase().trim();
    
    if (command.includes('clicar') || command.includes('pressionar')) {
      const element = document.activeElement as HTMLElement;
      if (element) {
        element.click();
      }
    } else if (command.includes('fechar')) {
      const modals = document.querySelectorAll('[role="dialog"]');
      modals.forEach(modal => {
        if (modal.getAttribute('aria-hidden') === 'false') {
          const closeButton = modal.querySelector('[aria-label="Fechar"]');
          if (closeButton) {
            (closeButton as HTMLElement).click();
          }
        }
      });
    }
  }
  
  // Detectar tipo de daltonismo
  private detectColorBlindType(): string | null {
    // Implementar detecção de daltonismo
    // Por enquanto, retornar null
    return null;
  }
  
  // Obter rótulo do elemento
  private getElementLabel(element: HTMLElement): string | null {
    // Tentar obter rótulo de várias fontes
    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel;
    
    const ariaLabelledBy = element.getAttribute('aria-labelledby');
    if (ariaLabelledBy) {
      const labelElement = document.getElementById(ariaLabelledBy);
      if (labelElement) return labelElement.textContent;
    }
    
    const title = element.getAttribute('title');
    if (title) return title;
    
    const placeholder = element.getAttribute('placeholder');
    if (placeholder) return placeholder;
    
    const textContent = element.textContent?.trim();
    if (textContent) return textContent;
    
    return null;
  }
  
  // Anunciar para leitor de tela
  announce(message: string, priority: 'polite' | 'assertive' = 'polite', timeout?: number) {
    const announcement: ScreenReaderAnnouncement = {
      message,
      priority,
      timeout,
    };
    
    this.announcementQueue.push(announcement);
    this.processAnnouncementQueue();
  }
  
  // Processar fila de anúncios
  private processAnnouncementQueue() {
    if (this.isProcessingQueue || this.announcementQueue.length === 0) return;
    
    this.isProcessingQueue = true;
    const announcement = this.announcementQueue.shift()!;
    
    const region = document.getElementById('announcement-region');
    if (region) {
      region.setAttribute('aria-live', announcement.priority);
      region.textContent = announcement.message;
      
      // Limpar após um tempo
      setTimeout(() => {
        region.textContent = '';
        this.isProcessingQueue = false;
        this.processAnnouncementQueue();
      }, announcement.timeout || 1000);
    }
  }
  
  // Obter estatísticas
  getStats(): {
    announcementQueue: number;
    isProcessingQueue: boolean;
    config: AssistiveTechnologyConfig;
  } {
    return {
      announcementQueue: this.announcementQueue.length,
      isProcessingQueue: this.isProcessingQueue,
      config: { ...this.config },
    };
  }
}
```

### 3. Conformidade WCAG

**Responsabilidade:** Verificação de conformidade com WCAG.

**Implementação:**
```typescript
// src/accessibility/wcagCompliance.ts
export interface WCAGRule {
  id: string;
  level: 'A' | 'AA' | 'AAA';
  description: string;
  check: (element: HTMLElement) => boolean;
  fix?: (element: HTMLElement) => void;
}

export interface WCAGReport {
  level: 'A' | 'AA' | 'AAA';
  passed: number;
  failed: number;
  total: number;
  percentage: number;
  issues: WCAGIssue[];
}

export interface WCAGIssue {
  ruleId: string;
  level: 'A' | 'AA' | 'AAA';
  description: string;
  element: HTMLElement;
  severity: 'error' | 'warning' | 'info';
  fix?: string;
}

export class WCAGComplianceChecker {
  private static instance: WCAGComplianceChecker;
  private rules: WCAGRule[];
  
  static getInstance(): WCAGComplianceChecker {
    if (!WCAGComplianceChecker.instance) {
      WCAGComplianceChecker.instance = new WCAGComplianceChecker();
    }
    return WCAGComplianceChecker.instance;
  }
  
  constructor() {
    this.rules = [];
    this.setupDefaultRules();
  }
  
  // Configurar regras padrão
  private setupDefaultRules() {
    // Regra 1.1.1 - Texto alternativo para imagens
    this.addRule({
      id: '1.1.1',
      level: 'A',
      description: 'Todas as imagens devem ter texto alternativo',
      check: (element) => {
        if (element.tagName === 'IMG') {
          const alt = element.getAttribute('alt');
          return alt !== null && alt !== '';
        }
        return true;
      },
      fix: (element) => {
        if (element.tagName === 'IMG' && !element.getAttribute('alt')) {
          element.setAttribute('alt', 'Imagem sem descrição');
        }
      },
    });
    
    // Regra 1.3.1 - Informações e relacionamentos
    this.addRule({
      id: '1.3.1',
      level: 'A',
      description: 'Informações devem ser apresentadas de forma estruturada',
      check: (element) => {
        if (element.tagName === 'TABLE') {
          const caption = element.querySelector('caption');
          const headers = element.querySelectorAll('th');
          return !!caption && headers.length > 0;
        }
        return true;
      },
    });
    
    // Regra 1.4.1 - Uso de cor
    this.addRule({
      id: '1.4.1',
      level: 'A',
      description: 'Cor não deve ser o único meio de transmitir informação',
      check: (element) => {
        const style = window.getComputedStyle(element);
        const color = style.color;
        const backgroundColor = style.backgroundColor;
        
        // Verificar se há contraste suficiente
        return this.hasSufficientContrast(color, backgroundColor);
      },
    });
    
    // Regra 1.4.3 - Contraste mínimo
    this.addRule({
      id: '1.4.3',
      level: 'AA',
      description: 'Contraste mínimo de 4.5:1 para texto normal',
      check: (element) => {
        const style = window.getComputedStyle(element);
        const color = style.color;
        const backgroundColor = style.backgroundColor;
        
        const contrast = this.calculateContrast(color, backgroundColor);
        return contrast >= 4.5;
      },
    });
    
    // Regra 2.1.1 - Teclado
    this.addRule({
      id: '2.1.1',
      level: 'A',
      description: 'Toda funcionalidade deve ser acessível por teclado',
      check: (element) => {
        if (element.tagName === 'BUTTON' || element.getAttribute('role') === 'button') {
          return element.tabIndex >= 0;
        }
        return true;
      },
    });
    
    // Regra 2.4.1 - Pular blocos
    this.addRule({
      id: '2.4.1',
      level: 'A',
      description: 'Deve haver uma forma de pular blocos de conteúdo',
      check: (element) => {
        const skipLinks = document.querySelectorAll('a[href="#main"], a[href="#content"]');
        return skipLinks.length > 0;
      },
    });
    
    // Regra 3.1.1 - Idioma da página
    this.addRule({
      id: '3.1.1',
      level: 'A',
      description: 'O idioma da página deve ser identificado',
      check: (element) => {
        if (element === document.documentElement) {
          return !!element.getAttribute('lang');
        }
        return true;
      },
    });
    
    // Regra 4.1.1 - Parsing
    this.addRule({
      id: '4.1.1',
      level: 'A',
      description: 'O HTML deve ser bem formado',
      check: (element) => {
        // Verificar se o HTML é bem formado
        return this.isWellFormedHTML(element);
      },
    });
  }
  
  // Adicionar regra
  addRule(rule: WCAGRule) {
    this.rules.push(rule);
  }
  
  // Remover regra
  removeRule(ruleId: string) {
    this.rules = this.rules.filter(rule => rule.id !== ruleId);
  }
  
  // Verificar conformidade
  checkCompliance(level: 'A' | 'AA' | 'AAA' = 'AA'): WCAGReport {
    const applicableRules = this.rules.filter(rule => {
      switch (level) {
        case 'A':
          return rule.level === 'A';
        case 'AA':
          return rule.level === 'A' || rule.level === 'AA';
        case 'AAA':
          return true;
        default:
          return false;
      }
    });
    
    const issues: WCAGIssue[] = [];
    let passed = 0;
    let failed = 0;
    
    applicableRules.forEach(rule => {
      const elements = this.getElementsToCheck(rule);
      
      elements.forEach(element => {
        if (rule.check(element)) {
          passed++;
        } else {
          failed++;
          issues.push({
            ruleId: rule.id,
            level: rule.level,
            description: rule.description,
            element,
            severity: rule.level === 'A' ? 'error' : 'warning',
            fix: rule.fix ? 'Regra pode ser corrigida automaticamente' : undefined,
          });
        }
      });
    });
    
    const total = passed + failed;
    const percentage = total > 0 ? (passed / total) * 100 : 100;
    
    return {
      level,
      passed,
      failed,
      total,
      percentage,
      issues,
    };
  }
  
  // Obter elementos para verificar
  private getElementsToCheck(rule: WCAGRule): HTMLElement[] {
    const elements: HTMLElement[] = [];
    
    // Verificar elementos específicos baseado na regra
    switch (rule.id) {
      case '1.1.1':
        elements.push(...Array.from(document.querySelectorAll('img')));
        break;
      case '1.3.1':
        elements.push(...Array.from(document.querySelectorAll('table')));
        break;
      case '1.4.1':
      case '1.4.3':
        elements.push(...Array.from(document.querySelectorAll('*')));
        break;
      case '2.1.1':
        elements.push(...Array.from(document.querySelectorAll('button, [role="button"]')));
        break;
      case '2.4.1':
        elements.push(document.documentElement);
        break;
      case '3.1.1':
        elements.push(document.documentElement);
        break;
      case '4.1.1':
        elements.push(document.documentElement);
        break;
      default:
        elements.push(...Array.from(document.querySelectorAll('*')));
    }
    
    return elements;
  }
  
  // Verificar contraste suficiente
  private hasSufficientContrast(color1: string, color2: string): boolean {
    const contrast = this.calculateContrast(color1, color2);
    return contrast >= 3; // Mínimo para AA
  }
  
  // Calcular contraste
  private calculateContrast(color1: string, color2: string): number {
    const rgb1 = this.parseColor(color1);
    const rgb2 = this.parseColor(color2);
    
    const luminance1 = this.calculateLuminance(rgb1);
    const luminance2 = this.calculateLuminance(rgb2);
    
    const lighter = Math.max(luminance1, luminance2);
    const darker = Math.min(luminance1, luminance2);
    
    return (lighter + 0.05) / (darker + 0.05);
  }
  
  // Analisar cor
  private parseColor(color: string): { r: number; g: number; b: number } {
    // Implementar parsing de cor
    // Por enquanto, retornar valores padrão
    return { r: 0, g: 0, b: 0 };
  }
  
  // Calcular luminância
  private calculateLuminance(rgb: { r: number; g: number; b: number }): number {
    const { r, g, b } = rgb;
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }
  
  // Verificar se HTML é bem formado
  private isWellFormedHTML(element: HTMLElement): boolean {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(element.outerHTML, 'text/html');
      return !doc.querySelector('parsererror');
    } catch {
      return false;
    }
  }
  
  // Corrigir problemas automaticamente
  fixIssues(issues: WCAGIssue[]): void {
    issues.forEach(issue => {
      if (issue.fix) {
        const rule = this.rules.find(r => r.id === issue.ruleId);
        if (rule && rule.fix) {
          rule.fix(issue.element);
        }
      }
    });
  }
  
  // Obter estatísticas
  getStats(): {
    totalRules: number;
    rulesByLevel: Record<string, number>;
  } {
    const rulesByLevel = this.rules.reduce((acc, rule) => {
      acc[rule.level] = (acc[rule.level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      totalRules: this.rules.length,
      rulesByLevel,
    };
  }
}
```

## Componentes de Acessibilidade

### 1. Componente de Acessibilidade

**Responsabilidade:** Componente principal de acessibilidade.

**Implementação:**
```typescript
// src/components/accessibility/AccessibilityProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { KeyboardNavigationManager } from '../../accessibility/keyboardNavigation';
import { AssistiveTechnologyManager } from '../../accessibility/assistiveTechnology';
import { WCAGComplianceChecker } from '../../accessibility/wcagCompliance';

interface AccessibilityContextType {
  keyboardNavigation: KeyboardNavigationManager;
  assistiveTechnology: AssistiveTechnologyManager;
  wcagCompliance: WCAGComplianceChecker;
  isAccessible: boolean;
  enableAccessibility: () => void;
  disableAccessibility: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | null>(null);

interface AccessibilityProviderProps {
  children: ReactNode;
  config?: {
    enableKeyboardNavigation?: boolean;
    enableAssistiveTechnology?: boolean;
    enableWCAGCompliance?: boolean;
    complianceLevel?: 'A' | 'AA' | 'AAA';
  };
}

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ 
  children, 
  config = {} 
}) => {
  const [isAccessible, setIsAccessible] = useState(false);
  
  const keyboardNavigation = KeyboardNavigationManager.getInstance();
  const assistiveTechnology = AssistiveTechnologyManager.getInstance();
  const wcagCompliance = WCAGComplianceChecker.getInstance();
  
  useEffect(() => {
    if (config.enableKeyboardNavigation) {
      keyboardNavigation.init();
    }
    
    if (config.enableAssistiveTechnology) {
      assistiveTechnology.init();
    }
    
    if (config.enableWCAGCompliance) {
      // Verificar conformidade periodicamente
      const interval = setInterval(() => {
        const report = wcagCompliance.checkCompliance(config.complianceLevel || 'AA');
        if (report.percentage < 80) {
          console.warn('WCAG compliance below 80%:', report);
        }
      }, 60000); // A cada 1 minuto
      
      return () => clearInterval(interval);
    }
    
    setIsAccessible(true);
  }, [config, keyboardNavigation, assistiveTechnology, wcagCompliance]);
  
  const enableAccessibility = () => {
    setIsAccessible(true);
    keyboardNavigation.init();
    assistiveTechnology.init();
  };
  
  const disableAccessibility = () => {
    setIsAccessible(false);
  };
  
  return (
    <AccessibilityContext.Provider value={{
      keyboardNavigation,
      assistiveTechnology,
      wcagCompliance,
      isAccessible,
      enableAccessibility,
      disableAccessibility,
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
};
```

### 2. Hook de Acessibilidade

**Responsabilidade:** Hook para gerenciar acessibilidade.

**Implementação:**
```typescript
// src/hooks/useAccessibility.ts
import { useCallback } from 'react';
import { useAccessibility } from '../components/accessibility/AccessibilityProvider';

export const useAccessibility = () => {
  const { 
    keyboardNavigation, 
    assistiveTechnology, 
    wcagCompliance, 
    isAccessible 
  } = useAccessibility();
  
  // Anunciar para leitor de tela
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    assistiveTechnology.announce(message, priority);
  }, [assistiveTechnology]);
  
  // Verificar conformidade WCAG
  const checkWCAGCompliance = useCallback((level: 'A' | 'AA' | 'AAA' = 'AA') => {
    return wcagCompliance.checkCompliance(level);
  }, [wcagCompliance]);
  
  // Corrigir problemas de acessibilidade
  const fixAccessibilityIssues = useCallback((issues: any[]) => {
    wcagCompliance.fixIssues(issues);
  }, [wcagCompliance]);
  
  // Adicionar elemento focado
  const addFocusableElement = useCallback((element: HTMLElement, options: any = {}) => {
    keyboardNavigation.addFocusableElement(element, options);
  }, [keyboardNavigation]);
  
  // Remover elemento focado
  const removeFocusableElement = useCallback((element: HTMLElement) => {
    keyboardNavigation.removeFocusableElement(element);
  }, [keyboardNavigation]);
  
  // Obter estatísticas de acessibilidade
  const getAccessibilityStats = useCallback(() => {
    return {
      keyboard: keyboardNavigation.getStats(),
      assistive: assistiveTechnology.getStats(),
      wcag: wcagCompliance.getStats(),
    };
  }, [keyboardNavigation, assistiveTechnology, wcagCompliance]);
  
  return {
    isAccessible,
    announce,
    checkWCAGCompliance,
    fixAccessibilityIssues,
    addFocusableElement,
    removeFocusableElement,
    getAccessibilityStats,
  };
};
```

## Configuração de Acessibilidade

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de acessibilidade.

**Implementação:**
```typescript
// src/accessibility/index.ts
import { KeyboardNavigationManager } from './keyboardNavigation';
import { AssistiveTechnologyManager } from './assistiveTechnology';
import { WCAGComplianceChecker } from './wcagCompliance';

export const initAccessibility = (config: {
  enableKeyboardNavigation?: boolean;
  enableAssistiveTechnology?: boolean;
  enableWCAGCompliance?: boolean;
  complianceLevel?: 'A' | 'AA' | 'AAA';
}) => {
  const keyboardNavigation = KeyboardNavigationManager.getInstance();
  const assistiveTechnology = AssistiveTechnologyManager.getInstance();
  const wcagCompliance = WCAGComplianceChecker.getInstance();
  
  // Configurar navegação por teclado
  if (config.enableKeyboardNavigation) {
    keyboardNavigation.init();
  }
  
  // Configurar tecnologias assistivas
  if (config.enableAssistiveTechnology) {
    assistiveTechnology.init();
  }
  
  // Configurar conformidade WCAG
  if (config.enableWCAGCompliance) {
    const report = wcagCompliance.checkCompliance(config.complianceLevel || 'AA');
    console.log('WCAG Compliance Report:', report);
  }
  
  return {
    keyboardNavigation,
    assistiveTechnology,
    wcagCompliance,
  };
};

export { KeyboardNavigationManager, AssistiveTechnologyManager, WCAGComplianceChecker };
```

## Troubleshooting

### 1. Problemas Comuns

**Navegação por teclado não funciona:**
- Verificar configuração
- Verificar elementos focados
- Verificar event listeners

**Leitor de tela não anuncia:**
- Verificar região de anúncios
- Verificar prioridade
- Verificar mensagens

**Conformidade WCAG baixa:**
- Verificar regras
- Verificar elementos
- Verificar correções

### 2. Soluções

**Debug de Acessibilidade:**
```typescript
// Debug de acessibilidade
const debugAccessibility = () => {
  const keyboardNavigation = KeyboardNavigationManager.getInstance();
  const assistiveTechnology = AssistiveTechnologyManager.getInstance();
  const wcagCompliance = WCAGComplianceChecker.getInstance();
  
  console.log('Keyboard Navigation Stats:', keyboardNavigation.getStats());
  console.log('Assistive Technology Stats:', assistiveTechnology.getStats());
  console.log('WCAG Compliance Stats:', wcagCompliance.getStats());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de testes automatizados
- Adição de relatórios de acessibilidade
- Implementação de correções automáticas
- Otimização de performance

### 2. Novas Funcionalidades
- Acessibilidade para PWA
- Acessibilidade para mobile
- Acessibilidade para desktop
- Análise de acessibilidade

### 3. Integração
- Integração com ferramentas de acessibilidade
- Integração com sistemas de teste
- Integração com sistemas de monitoramento
- Integração com sistemas de relatórios