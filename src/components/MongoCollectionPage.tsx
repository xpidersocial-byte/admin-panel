import { useState } from 'react';

export const MongoCollectionPage = () => {
  const [collections] = useState(['users', 'posts', 'comments']);

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-white">MongoDB Collections</h2>
      <div className="space-y-4">
        {collections.map((collection) => (
          <div key={collection} className="p-4 bg-slate-900 rounded text-white flex justify-between items-center">
            <span>{collection}</span>
            <button className="text-blue-400 hover:text-blue-300">Manage</button>
          </div>
        ))}
      </div>
    </div>
  );
};
