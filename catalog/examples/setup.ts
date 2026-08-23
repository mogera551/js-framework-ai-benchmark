// React requires this flag before act() will flush work in a test environment;
// without it act() warns and does not do what the tests below assume.
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
