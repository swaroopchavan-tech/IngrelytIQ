import React from 'react';
import { UserIcon, ShieldCheckIcon, HeartPulseIcon, InstagramIcon } from './Icons';

export default function AboutFounder() {
  return (
    <section id="about-founder" className="py-16 md:py-24 bg-slate-50/80 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-3">
            <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
            <span>About the Founder</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            The Person Behind IngrelytIQ
          </h2>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(17rem,0.8fr)_minmax(0,1.6fr)]">
          <aside className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-white to-emerald-50 p-6 shadow-xl sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 shadow-lg shadow-emerald-700/20">
                <UserIcon className="h-12 w-12 text-white" />
              </div>
              <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">Swaroop Chavan</h3>
              <p className="mt-1 text-sm font-semibold text-emerald-700">Founder of IngrelytIQ</p>
              <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600">
                Student <span className="text-emerald-500">|</span> Technology Enthusiast <span className="text-emerald-500">|</span> Aspiring Entrepreneur
              </p>
            </div>

            <div className="my-6 space-y-3 border-y border-emerald-100 py-5 text-sm text-slate-700">
              <p>
                <span className="mr-2 text-emerald-600">●</span>Originally from Maharashtra, India
              </p>
              <p>
                <span className="mr-2 text-emerald-600">●</span>Currently living in Goa, India
              </p>
            </div>

            <a
              href="https://www.instagram.com/the.swarroop/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              <InstagramIcon className="h-5 w-5" />
              Follow @the.swarroop
            </a>
          </aside>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8 lg:p-10">
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">
              Every meaningful idea begins with curiosity.
            </p>
            <div className="space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
              <p>
                I&apos;m Swaroop Chavan, a student passionate about technology, innovation and entrepreneurship. Originally from Maharashtra and currently living in Goa, I have always been interested in exploring how technology can solve everyday problems.
              </p>
              <p>
                My journey with IngrelytIQ began with a simple question: Why is it so difficult for everyday consumers to understand what&apos;s actually inside the packaged food they buy?
              </p>
              <p>
                That curiosity inspired me to start building IngrelytIQ, a food-intelligence platform designed to make ingredient information, nutrition insights and food transparency easier to understand.
              </p>
              <p>
                I&apos;m learning, experimenting and building this project step by step, with a long-term vision of making food information more accessible to everyone.
              </p>
              <p>
                This is not just a project for me. It&apos;s the beginning of my journey as a young builder and aspiring entrepreneur.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <HeartPulseIcon className="h-5 w-5" />
            </div>
            <div>
              <h4 className="mb-2 text-sm font-bold uppercase tracking-wider text-emerald-950">Mission</h4>
              <p className="text-sm leading-relaxed text-emerald-900 sm:text-base">
                Help people in India make more informed food choices by making product ingredients, nutrition, allergens, and available food-safety information easier to understand.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-white p-4 text-center">
            <ShieldCheckIcon className="mx-auto mb-2 h-6 w-6 text-emerald-600" />
            <p className="text-xs font-bold text-slate-700">Transparency First</p>
            <p className="mt-1 text-[11px] text-slate-500">No hidden agendas, no brand favoritism</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-white p-4 text-center">
            <HeartPulseIcon className="mx-auto mb-2 h-6 w-6 text-emerald-600" />
            <p className="text-xs font-bold text-slate-700">Consumer Focused</p>
            <p className="mt-1 text-[11px] text-slate-500">Built for everyday Indian families</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-white p-4 text-center">
            <UserIcon className="mx-auto mb-2 h-6 w-6 text-emerald-600" />
            <p className="text-xs font-bold text-slate-700">Community Driven</p>
            <p className="mt-1 text-[11px] text-slate-500">Powered by open food data</p>
          </div>
        </div>
      </div>
    </section>
  );
}
