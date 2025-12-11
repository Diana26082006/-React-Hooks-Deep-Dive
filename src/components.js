import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useTransition,
  useId,
  useDebugValue
} from 'react';

// --- 1. useMemo та продуктивність ---

/**
 * 1.1. Компонент, що обчислює number * multiplier, використовуючи useMemo для мемоізації результату.
 */
export const ExpensiveCalculation = ({ number, multiplier }) => {
  const result = useMemo(() => {
    // Уявімо, що це справді "дорога" операція
    // console.log('Виконую дороге обчислення...');
    return number * multiplier;
  }, [number, multiplier]); // Залежності: перерахунок лише при зміні number або multiplier

  return (
    <div>
      <p>Result: {result}</p>
    </div>
  );
};

/**
 * 1.2. Компонент, що фільтрує масив елементів, використовуючи useMemo для мемоізації відфільтрованого списку.
 */
export const FilteredList = ({ items, filter }) => {
  const filteredItems = useMemo(() => {
    // console.log('Виконую фільтрацію списку...');
    if (!filter) return items;

    const lowerCaseFilter = filter.toLowerCase();
    return items.filter(item =>
      item.toLowerCase().includes(lowerCaseFilter)
    );
  }, [items, filter]); // Залежності: перефільтрація лише при зміні items або filter

  return (
    <ul>
      {filteredItems.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
};


// --- 2. useCallback ---

/**
 * 2.1. Компонент, що використовує useCallback для створення стабільної функції handleClick.
 */
export const ParentWithCallback = () => {
  const [count, setCount] = useState(0);

  // Функція створюється лише один раз. Використовуємо функціональне оновлення стану.
  const handleClick = useCallback(() => {
    setCount(prevCount => prevCount + 1);
  }, []);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={handleClick}>Click</button>
    </div>
  );
};

/**
 * 2.2. Компонент, що використовує useCallback для створення стабільної функції handleSearch.
 */
export const SearchComponent = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Стабільна функція для оновлення стану, не перевизначається при рендері.
  const handleSearch = useCallback((event) => {
    setSearchTerm(event.target.value);
  }, []);

  return (
    <div>
      <input
        type="text"
        value={searchTerm}
        onChange={handleSearch}
        placeholder="Введіть пошуковий термін"
      />
      <p>Пошук: {searchTerm}</p>
    </div>
  );
};


// --- 3. useRef ---

/**
 * 3.1. Компонент, що використовує useRef для фокусування на елементі input.
 */
export const FocusInput = () => {
  const inputRef = useRef(null);

  const focusTheInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div>
      <input type="text" ref={inputRef} placeholder="Тут буде фокус" />
      <button onClick={focusTheInput}>Focus</button>
    </div>
  );
};

/**
 * 3.2. Компонент, що використовує useRef для відстеження кількості рендерів.
 */
export const RenderCounter = () => {
  const renderCountRef = useRef(0);
  const [, setDummyState] = useState(0); // Фіктивний стан для примусового ререндеру

  // Оновлюємо значення ref.current безпосередньо в тілі компонента (до return).
  renderCountRef.current += 1;

  const forceRerender = () => {
    setDummyState(prev => prev + 1);
  };

  return (
    <div>
      <p>Render count: {renderCountRef.current}</p>
      <button onClick={forceRerender}>Re-render</button>
    </div>
  );
};

/**
 * 3.3. Компонент, що відстежує попереднє значення prop.
 */
export const PreviousValue = ({ value }) => {
  const prevValueRef = useRef();

  // useEffect спрацьовує ПІСЛЯ рендеру.
  useEffect(() => {
    // Зберігаємо ТЕПЕРІШНЄ значення value як "попереднє" для наступного рендеру.
    prevValueRef.current = value;
  });

  // Значення, яке було збережено наприкінці попереднього рендеру.
  const prevValue = prevValueRef.current;

  return (
    <p>
      Current: {value}, Previous: {prevValue !== undefined ? prevValue : 'undefined'}
    </p>
  );
};


// --- 4. useImperativeHandle з forwardRef ---

/**
 * 4.1. Дочірній компонент, що використовує forwardRef та useImperativeHandle.
 */
export const CustomInput = forwardRef((props, ref) => {
  const inputRef = useRef();

  // Експонуємо метод focus()
  useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current.focus();
    },
  }));

  return <input {...props} type="text" ref={inputRef} placeholder="Кастомний ввід" />;
});

/**
 * 4.1. Батьківський компонент, що використовує CustomInput та викликає його focus().
 */
export const ParentOfCustomInput = () => {
  const customInputRef = useRef(null);

  const handleFocusClick = () => {
    if (customInputRef.current && typeof customInputRef.current.focus === 'function') {
      customInputRef.current.focus();
    }
  };

  return (
    <div>
      <CustomInput ref={customInputRef} />
      <button onClick={handleFocusClick}>Focus Input</button>
    </div>
  );
};


// --- 5. useLayoutEffect ---

/**
 * 5.1. Компонент, що вимірює ширину елемента за допомогою useLayoutEffect.
 */
export const MeasureElement = () => {
  const [width, setWidth] = useState(0);
  const divRef = useRef(null);

  // useLayoutEffect спрацьовує синхронно після DOM-мутацій, але перед відображенням браузером.
  useLayoutEffect(() => {
    if (divRef.current) {
      const currentWidth = divRef.current.offsetWidth;
      setWidth(currentWidth);
    }
  }, []); // Спрацює лише після монтування

  return (
    <div>
      <div ref={divRef} style={{ display: 'inline-block' }}>
        Content
      </div>
      <p>Width: {width}px</p>
    </div>
  );
};

/**
 * 5.2. Компонент, що використовує useLayoutEffect для прокручування до верху вікна.
 */
export const ScrollToTop = () => {
  useLayoutEffect(() => {
    // Встановлюємо прокрутку вікна на 0
    window.scrollTo(0, 0);
  }, []); // Спрацює лише після монтування

  return (
    <div>
      <p>Прокручено до верху</p>
    </div>
  );
};


// --- 6. useDebugValue ---

/**
 * 6.1. Кастомний гачок, що використовує useDebugValue.
 */
export const useOnlineStatus = () => {
  // Жорстко кодуємо true для тестування
  const isOnline = true;

  // useDebugValue відображає інформацію в React DevTools
  useDebugValue(isOnline ? 'Онлайн' : 'Офлайн');

  return isOnline;
};

/**
 * 6.1. Компонент, що використовує useOnlineStatus.
 */
export const OnlineIndicator = () => {
  const isOnline = useOnlineStatus();

  return (
    <p>Статус: {isOnline ? 'Онлайн' : 'Офлайн'}</p>
  );
};


// --- 7. useTransition (React 18) ---

/**
 * 7.1. Компонент, що використовує useTransition для м'якого перемикання вкладок.
 */
export const TabSwitcher = () => {
  const [activeTab, setActiveTab] = useState('Вкладка 1');
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (tabName) => {
    // Обгортаємо оновлення стану в startTransition
    startTransition(() => {
      setActiveTab(tabName);
    });
  };

  return (
    <div>
      <button
        onClick={() => handleTabChange('Вкладка 1')}
        disabled={isPending}
      >
        Вкладка 1
      </button>
      <button
        onClick={() => handleTabChange('Вкладка 2')}
        disabled={isPending}
      >
        Вкладка 2
      </button>

      <div>
        {isPending ? (
          <p>Завантаження...</p>
        ) : (
          <p>Вміст {activeTab}</p>
        )}
      </div>
    </div>
  );
};


// --- 8. useId ---

/**
 * 8.1. Компонент, що використовує useId для генерації унікальних ID.
 */
export const FormWithId = () => {
  const id = useId();
  const inputId = `name-input-${id}`;

  return (
    <div>
      <label htmlFor={inputId}>Ім'я:</label>
      <input type="text" id={inputId} />
    </div>
  );
};


// --- 9. Власні гачки – Розширений рівень ---

/**
 * 9.1. Кастомний гачок useFetch (спрощена тестова версія).
 */
export const useFetch = (url) => {
  // Жорстко кодовані тестові дані
  const data = 'test data';
  const loading = false;
  const error = null;

  return { data, loading, error };
};

/**
 * 9.1. Компонент, що використовує useFetch.
 */
export const DataFetcher = () => {
  const { data } = useFetch('https://api.example.com');

  return (
    <p>Data: {data}</p>
  );
};

/**
 * 9.2. Кастомний гачок useToggle.
 */
export const useToggle = (initialState = false) => {
  const [state, setState] = useState(initialState);

  const toggle = useCallback(() => {
    setState(prev => !prev);
  }, []);

  return [state, toggle];
};

/**
 * 9.2. Компонент, що використовує useToggle.
 */
export const ToggleComponent = () => {
  const [isOn, toggle] = useToggle(false);

  return (
    <div>
      <p>{isOn ? 'ON' : 'OFF'}</p>
      <button onClick={toggle}>Toggle</button>
    </div>
  );
};
