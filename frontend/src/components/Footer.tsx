export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white/70 backdrop-blur dark:border-gray-800 dark:bg-gray-900/40">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          © {new Date().getFullYear()}{' '}
          <span className="font-semibold text-gray-700 dark:text-gray-200">
            Learn with Leaders
          </span>
          . All rights reserved.
        </p>
      </div>
    </footer>
  );
};

