import React, { useState } from 'react';
import { api } from '../../config/firebase';
export default function PrivateImage({ id }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  return (
    <span className="block">
      <button
        className="underline"
        type="button"
        onClick={async () => {
          if (url) return setUrl('');
          try {
            setError('');
            setUrl((await api('/uploads/' + id)).url);
          } catch (e) {
            setError(e.message);
          }
        }}
      >
        {url ? 'Hide image' : 'View private image'}
      </button>
      {url && (
        <img
          src={url}
          alt="Private submission"
          referrerPolicy="no-referrer"
          className="max-h-72 max-w-full rounded-xl"
        />
      )}
      {error && <span role="alert">{error}</span>}
    </span>
  );
}
