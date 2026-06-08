import React, { useState } from 'react';

/**
 * FilloutEmbed – Renders a Fillout form inside an iframe.
 * To change the form: update the FORM_URL constant below.
 * Fillout forms embed natively via iframe with no extra config needed.
 */
const FORM_URL = 'https://automatil.fillout.com/t/uzs5i6FuKPus';

export default function FilloutEmbed() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="flex flex-col h-full">
      {!loaded && (
        <div className="flex items-center justify-center py-16 text-gray-400">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-sm">Loading form…</p>
          </div>
        </div>
      )}
      <iframe
        src={FORM_URL}
        title="Investorlift Leads"
        onLoad={() => setLoaded(true)}
        className={`w-full flex-1 border-0 rounded-xl transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0 h-0'}`}
        style={{ minHeight: 'calc(100vh - 120px)' }}
        allow="clipboard-write"
      />
    </div>
  );
}
