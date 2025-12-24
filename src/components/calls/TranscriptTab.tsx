'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Search, MessageSquare, FileText } from 'lucide-react';

interface TranscriptTabProps {
  transcriptText: string;
}

function highlightText(text: string, term: string): React.ReactNode {
  if (!term) return text;

  const parts = text.split(new RegExp(`(${term})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === term.toLowerCase() ? (
      <mark key={i} className="bg-yellow-200 rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function TranscriptTab({ transcriptText }: TranscriptTabProps) {
  const [search, setSearch] = useState('');

  const lines = transcriptText.split('\n').filter(line => line.trim());
  const wordCount = transcriptText.split(/\s+/).filter(Boolean).length;

  // Filter lines if searching
  const filteredLines = search
    ? lines.filter(line => line.toLowerCase().includes(search.toLowerCase()))
    : lines;

  const matchCount = search
    ? (transcriptText.match(new RegExp(search, 'gi')) || []).length
    : 0;

  return (
    <div className="space-y-4">
      {/* Header with search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2 text-gray-500">
          <MessageSquare className="h-5 w-5" />
          <span className="font-medium">
            {lines.length} lines | {wordCount} words
          </span>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search transcript..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-gray-50 border-gray-200 focus:bg-white"
          />
        </div>
      </div>

      {/* Search results info */}
      {search && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">
            Found {matchCount} match{matchCount !== 1 ? 'es' : ''} in {filteredLines.length} line{filteredLines.length !== 1 ? 's' : ''}
          </span>
          <button
            onClick={() => setSearch('')}
            className="text-blue-600 hover:underline"
          >
            Clear search
          </button>
        </div>
      )}

      {/* Transcript */}
      <Card>
        <CardContent className="p-6">
          {transcriptText ? (
            <div className="space-y-3">
              {filteredLines.map((line, index) => {
                // Try to detect if line has a speaker prefix (e.g., "Rep:", "John:")
                const speakerMatch = line.match(/^([^:]+):\s*(.*)$/);
                const hasSpeaker = speakerMatch && speakerMatch[1].length < 30;

                if (hasSpeaker && speakerMatch) {
                  const speaker = speakerMatch[1].trim();
                  const text = speakerMatch[2].trim();
                  const speakerLower = speaker.toLowerCase();
                  const isRep = speakerLower.includes('rep') ||
                    speakerLower.includes('sales') ||
                    speakerLower.includes('agent') ||
                    speakerLower.includes('me');

                  return (
                    <div
                      key={index}
                      className={cn(
                        'p-4 rounded-xl',
                        isRep
                          ? 'bg-blue-50/50 border border-blue-100 mr-8'
                          : 'bg-gray-50 border border-gray-100 ml-8'
                      )}
                    >
                      <span
                        className={cn(
                          'text-sm font-semibold',
                          isRep ? 'text-blue-700' : 'text-gray-700'
                        )}
                      >
                        {speaker}:
                      </span>
                      <p className="text-gray-700 leading-relaxed text-sm mt-1">
                        {search ? highlightText(text, search) : text}
                      </p>
                    </div>
                  );
                }

                // Plain text line
                return (
                  <p key={index} className="text-gray-700 leading-relaxed text-sm py-1">
                    {search ? highlightText(line, search) : line}
                  </p>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No transcript available</p>
            </div>
          )}

          {search && filteredLines.length === 0 && (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                No lines found matching &quot;{search}&quot;
              </p>
              <button
                onClick={() => setSearch('')}
                className="text-blue-600 hover:underline text-sm mt-2"
              >
                Clear search
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
