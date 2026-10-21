import React from 'react'
import { ArrowRight } from "lucide-react";

function Newsletter() {
  return (
      <section className="relative flex flex-col items-center justify-center py-12">
      <div className="mx-auto w-full max-w-7xl px-4">
        <div className="relative flex flex-col items-center justify-center w-full text-center py-20">
          <h2 className="text-4xl lg:text-5xl xl:text-6xl font-semibold mt-8 lg:leading-snug">
            From Idea to Launch <br /> Faster Than Ever
          </h2>

          <p className="text-gray-500 mt-6 max-w-md mx-auto">
            Build stunning websites with an intuitive drag-and-drop builder
            and powerful AI assistant.
          </p>

          <a
            href="/sign-in"
            className="mt-6 inline-flex items-center rounded-md bg-white text-black px-5 py-2.5 font-medium hover:bg-gray-100 transition"
          >
            Get started for free
            <ArrowRight className="w-4 h-4 ml-2" />
          </a>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4">
        <div className="flex items-center justify-center w-full -mt-20 md:-mt-40">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between w-full gap-6 px-4 md:px-8 rounded-lg lg:rounded-2xl border border-gray-200 dark:border-gray-800 py-4 md:py-8">
            <div className="flex flex-col items-start gap-4 w-full">
              <h4 className="text-xl md:text-2xl font-semibold">
                Join our newsletter
              </h4>

              <p className="text-base text-gray-500">
                Be up to date with everything about AI builder.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 w-full md:w-auto md:min-w-80 mt-2 md:mt-0">
              <form
                action="#"
                className="flex flex-col sm:flex-row items-center gap-2 w-full md:max-w-xs"
              >
                <input
                  required
                  type="email"
                  placeholder="Enter your email"
                  className="w-full min-w-0 rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm outline-none transition focus:border-blue-500"
                />

                <button
                  type="submit"
                  className="w-full sm:w-auto shrink-0 rounded-md bg-gray-100 text-gray-900 px-4 py-2 text-sm font-medium hover:bg-gray-200 transition dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
                >
                  Subscribe
                </button>
              </form>

              <p className="text-xs text-gray-500">
                By subscribing you agree with our{" "}
                <a href="#" className="underline hover:text-foreground">
                  Privacy Policy
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Newsletter