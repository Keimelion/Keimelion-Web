import type { LandscapeProps } from './landscape-props'

export function AutumnNight({ isMainGroupVisible }: LandscapeProps): React.JSX.Element {
  return (
    <svg
      className="sn"
      viewBox="0 0 1440 456"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="na-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#94405c" stopOpacity="0" />
          <stop offset="0.6" stopColor="#b64f58" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ee8a55" stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id="na-m">
          <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.6" />
          <stop offset=".45" stopColor="#ffcf8a" stopOpacity="0.21" />
          <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="na-l">
          <stop offset="0" stopColor="#ffb03d" stopOpacity="0.85" />
          <stop offset=".45" stopColor="#ffb03d" stopOpacity="0.30" />
          <stop offset="1" stopColor="#ffb03d" stopOpacity="0" />
        </radialGradient>
        <path
          id="na-f"
          d="M0 -8c3 3 8 3 8 7c-3 0 -3 4 -6 4l-2 6l-2 -6c-3 0 -3 -4 -6 -4c0 -4 5 -4 8 -7z"
        />
        <g id="na-o">
          <path
            d="M0 -50c18 0 24 12 23 27c-1 17 -11 25 -23 25s-22 -8 -23 -25c-1 -15 5 -27 23 -27z"
            fill="#7a4a3c"
          />
          <path
            d="M-20 -48c4 -2 10 0 14 3h12c4 -3 10 -5 14 -3c0 6 -2 10 -5 12h-30c-3 -2 -5 -6 -5 -12z"
            fill="#7a4a3c"
          />
          <ellipse cx="0" cy="-15" rx="14" ry="15" fill="#e8bd8a" />
          <path
            d="M-8 -20q4 5 8 0q4 5 8 0M-10 -12q5 5 10 0q5 5 10 0M-6 -4q3 4 6 0q3 4 6 0"
            fill="none"
            stroke="#a8683f"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-22 -30c-6 12 -5 24 4 30c4 -8 4 -20 -4 -30zM22 -30c6 12 5 24 -4 30c-4 -8 -4 -20 4 -30z"
            fill="#5a332f"
          />
          <circle cx="-8.5" cy="-35" r="9.5" fill="#fbe7c4" />
          <circle cx="8.5" cy="-35" r="9.5" fill="#fbe7c4" />
          <g className="blk">
            <circle cx="-8" cy="-35" r="5.6" fill="#f2a63d" />
            <circle cx="8" cy="-35" r="5.6" fill="#f2a63d" />
            <circle cx="-8" cy="-35" r="3.3" fill="#1c1a33" />
            <circle cx="8" cy="-35" r="3.3" fill="#1c1a33" />
            <circle cx="-9.2" cy="-36.4" r="1.1" fill="#fff" />
            <circle cx="6.8" cy="-36.4" r="1.1" fill="#fff" />
          </g>
          <path d="M-3 -31h6l-3 7z" fill="#e88a2c" />
          <path
            d="M-8 2v4M-4 2v4M4 2v4M8 2v4"
            fill="none"
            stroke="#e88a2c"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g id="na-n">
          <ellipse cx="4" cy="2" rx="50" ry="8" fill="#1a0d24" opacity=".45" />
          <path
            d="M-30 4C-14 -4 -16 -26 -14 -52C-12 -84 -22 -104 -46 -128L-38 -136C-22 -122 -10 -114 -4 -100C-2 -124 -8 -150 -20 -176L-9 -180C4 -156 10 -132 12 -106C22 -122 40 -132 62 -140L66 -131C46 -120 26 -102 20 -78C14 -50 16 -14 38 4C24 2 14 -3 6 -2C-6 -1 -14 3 -30 4z"
            fill="#3a2140"
          />
          <path
            d="M12 -106C22 -122 40 -132 62 -140L66 -131C46 -120 26 -102 20 -78C14 -50 16 -14 38 4C24 2 14 -3 6 -2C10 -34 2 -70 12 -106z"
            fill="#251530"
          />
          <path
            d="M-40 -130C-60 -138 -74 -136 -92 -146M-58 -137C-66 -150 -68 -160 -80 -170M-42 -131C-44 -150 -52 -162 -54 -180M-14 -178C-24 -196 -34 -200 -40 -214M-10 -176C-4 -196 6 -204 8 -220M62 -136C78 -144 86 -156 102 -160M50 -132C56 -150 54 -164 64 -178M80 -146C94 -140 100 -142 112 -136"
            fill="none"
            stroke="#3a2140"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-92 -146l-14 2M-92 -146l-10 -10M-80 -170l-10 -6M-54 -180l-8 -8M-54 -180l5 -10M-40 -214l-10 -4M8 -220l8 -8M102 -160l12 -8M102 -160l12 2M64 -178l8 -10M64 -178l-6 -8"
            fill="none"
            stroke="#3a2140"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-8 -10c4 -24 0 -44 0 -64M-2 -84q4 -8 0 -16"
            fill="none"
            stroke="#573354"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx="0" cy="-52" rx="5.5" ry="8" fill="#251530" />
          <ellipse cx="0" cy="-51" rx="3" ry="5" fill="#160b1e" />
          <g transform="translate(-106 -141) scale(1.0146253316153524) rotate(-26)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#f2a63d"
            />
          </g>
          <g transform="translate(-90 -173) scale(0.8651507340617228) rotate(26)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#e8663c"
            />
          </g>
          <g transform="translate(-62 -185) scale(0.9184139290897081) rotate(-1)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#e8663c"
            />
          </g>
          <g transform="translate(-50 -215) scale(0.8282851265140504) rotate(10)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#c43d4e"
            />
          </g>
          <g transform="translate(16 -225) scale(1.0450344045781605) rotate(33)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#c43d4e"
            />
          </g>
          <g transform="translate(114 -165) scale(0.8592949717955153) rotate(-3)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#f2a63d"
            />
          </g>
          <g transform="translate(112 -133) scale(0.9479053382203355) rotate(-39)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#c43d4e"
            />
          </g>
          <g transform="translate(72 -185) scale(0.8179669085057947) rotate(-44)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#e8663c"
            />
          </g>
          <g transform="translate(58 -183) scale(1.1051038985948296) rotate(15)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#c43d4e"
            />
          </g>
          <g transform="translate(-74 -135) scale(1.0709733135324289) rotate(-11)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#e8663c"
            />
          </g>
          <g transform="translate(40 -125) scale(1.110542386662843) rotate(57)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#c43d4e"
            />
          </g>
          <g transform="translate(-30 -197) scale(0.8717360420970812) rotate(-32)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#f2a63d"
            />
          </g>
          <g transform="translate(90 -149) scale(1.077548477408397) rotate(53)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#c43d4e"
            />
          </g>
          <g transform="translate(-66 -149) scale(1.0704030833643432) rotate(56)">
            <path
              d="M0 -7c3 3 8 3 7 8c-3 4 -8 5 -8 9c-4 -3 -8 -5 -7 -10c1 -4 5 -4 8 -7z"
              fill="#e8663c"
            />
          </g>
        </g>
        <g id="na-p">
          <ellipse cx="3" cy="2" rx="34" ry="5" fill="#1a0d24" opacity=".45" />
          <ellipse cx="-17" cy="-17" rx="15" ry="18" fill="#c4511f" />
          <ellipse cx="17" cy="-17" rx="15" ry="18" fill="#c4511f" />
          <ellipse cx="-9" cy="-17" rx="14" ry="19.5" fill="#e8702c" />
          <ellipse cx="9" cy="-17" rx="14" ry="19.5" fill="#e8702c" />
          <ellipse cx="0" cy="-17" rx="11" ry="20" fill="#f79245" />
          <path d="M-3 -35c0 -6 2 -10 8 -12l3 4c-4 2 -5 5 -5 8z" fill="#5f7d3a" />
          <g className="lue">
            <path
              d="M-16 -21l9 -7l4 9zM16 -21l-9 -7l-4 9zM-17 -12c6 3 10 2 12 0l3 4l4 -4c4 3 9 2 15 -1c-3 10 -9 14 -17 14s-14 -4 -17 -13z"
              fill="#ffe98f"
            />
          </g>
        </g>
        <g id="na-q">
          <ellipse cx="3" cy="2" rx="34" ry="5" fill="#1a0d24" opacity=".45" />
          <ellipse cx="-17" cy="-17" rx="15" ry="18" fill="#c4511f" />
          <ellipse cx="17" cy="-17" rx="15" ry="18" fill="#c4511f" />
          <ellipse cx="-9" cy="-17" rx="14" ry="19.5" fill="#e8702c" />
          <ellipse cx="9" cy="-17" rx="14" ry="19.5" fill="#e8702c" />
          <ellipse cx="0" cy="-17" rx="11" ry="20" fill="#f79245" />
          <path d="M-3 -35c0 -6 2 -10 8 -12l3 4c-4 2 -5 5 -5 8z" fill="#5f7d3a" />
          <g className="lue">
            <circle cx="-9" cy="-21" r="4.5" fill="#ffe98f" />
            <circle cx="9" cy="-21" r="4.5" fill="#ffe98f" />
            <path d="M-13 -11h26c-2 8 -7 11 -13 11s-11 -3 -13 -11z" fill="#ffe98f" />
          </g>
          <rect x="-4" y="-11" width="5" height="4" fill="#e8702c" />
        </g>
        <g id="na-w">
          <ellipse cx="2" cy="2" rx="40" ry="6" fill="#1a0d24" opacity=".4" />
          <path d="M-24 2L-15 -72h30L24 2z" fill="#a05a5e" />
          <path d="M4 2V-72h11L24 2z" fill="#7c3f50" />
          <path d="M-19 -70C-16 -92 16 -92 19 -70z" fill="#4a2548" />
          <rect x="-8" y="-22" width="15" height="24" fill="#4a2548" rx="7" />
          <rect x="-5" y="-54" width="10" height="13" fill="#ffd98a" rx="4" />
          <path
            d="M0 -54v13M-5 -48h10"
            fill="none"
            stroke="#4a2548"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-20 -30h9M12 -36h7M-17 -46h7M10 -16h11"
            fill="none"
            stroke="#7c3f50"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(0 -76)">
            <g className="ail">
              <g transform="rotate(20)">
                <path
                  d="M0 0V-56"
                  fill="none"
                  stroke="#f4d9a8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M2 -12h13v-40h-13z" fill="#f4d9a8" opacity=".85" />
                <path
                  d="M2 -22h13M2 -32h13M2 -42h13M8.5 -12v-40"
                  fill="none"
                  stroke="#a05a5e"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <g transform="rotate(110)">
                <path
                  d="M0 0V-56"
                  fill="none"
                  stroke="#f4d9a8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M2 -12h13v-40h-13z" fill="#f4d9a8" opacity=".85" />
                <path
                  d="M2 -22h13M2 -32h13M2 -42h13M8.5 -12v-40"
                  fill="none"
                  stroke="#a05a5e"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <g transform="rotate(200)">
                <path
                  d="M0 0V-56"
                  fill="none"
                  stroke="#f4d9a8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M2 -12h13v-40h-13z" fill="#f4d9a8" opacity=".85" />
                <path
                  d="M2 -22h13M2 -32h13M2 -42h13M8.5 -12v-40"
                  fill="none"
                  stroke="#a05a5e"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <g transform="rotate(290)">
                <path
                  d="M0 0V-56"
                  fill="none"
                  stroke="#f4d9a8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M2 -12h13v-40h-13z" fill="#f4d9a8" opacity=".85" />
                <path
                  d="M2 -22h13M2 -32h13M2 -42h13M8.5 -12v-40"
                  fill="none"
                  stroke="#a05a5e"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>
            <circle cx="0" cy="0" r="4" fill="#4a2548" />
          </g>
        </g>
      </defs>
      <path d="M-1400 60H1450v250H-1400z" fill="url(#na-g)" />
      <g className="cl">
        <circle cx="1356" cy="48" r="1.4" fill="#ffe9c9" opacity="0.55" />
        <circle cx="1274" cy="42" r="1.9" fill="#ffe9c9" opacity="0.75" />
        <circle cx="1429" cy="15" r="1.1" fill="#ffe9c9" opacity="0.55" />
        <circle cx="1208" cy="83" r="1.1" fill="#ffe9c9" opacity="0.75" />
        <circle cx="1425" cy="26" r="1.9" fill="#ffe9c9" opacity="1" />
        <circle cx="1279" cy="9" r="1.4" fill="#ffe9c9" opacity="1" />
        <g transform="translate(1355 60)">
          <path
            className="tw"
            style={{ animationDelay: '-3.5s' }}
            d="M0 -5Q0.7 -0.7 5 0Q0.7 0.7 0 5Q-0.7 0.7 -5 0Q-0.7 -0.7 0 -5z"
            fill="#ffe9c9"
          />
        </g>
        <circle cx="-23" cy="86" r="1.1" fill="#ffe9c9" opacity="1" />
        <circle cx="1350" cy="14" r="0.9" fill="#ffe9c9" opacity="0.75" />
        <circle cx="-192" cy="22" r="1.1" fill="#ffe9c9" opacity="0.55" />
        <circle cx="1130" cy="83" r="1.4" fill="#ffe9c9" opacity="0.75" />
        <circle cx="1426" cy="75" r="0.9" fill="#ffe9c9" opacity="1" />
        <g transform="translate(906 76)">
          <path
            className="tw"
            style={{ animationDelay: '-3.3s' }}
            d="M0 -6.5Q0.9 -0.9 6.5 0Q0.9 0.9 0 6.5Q-0.9 0.9 -6.5 0Q-0.9 -0.9 0 -6.5z"
            fill="#ffe9c9"
          />
        </g>
        <g transform="translate(1228 53)">
          <path
            className="tw"
            style={{ animationDelay: '-0.7s' }}
            d="M0 -8Q1.1 -1.1 8 0Q1.1 1.1 0 8Q-1.1 1.1 -8 0Q-1.1 -1.1 0 -8z"
            fill="#ffe9c9"
          />
        </g>
        <circle cx="1364" cy="39" r="1.4" fill="#ffe9c9" opacity="0.75" />
        <circle cx="-278" cy="8" r="1.1" fill="#ffe9c9" opacity="0.75" />
        <circle cx="-218" cy="85" r="1.9" fill="#ffe9c9" opacity="0.55" />
        <g transform="translate(-427 74)">
          <path
            className="tw"
            style={{ animationDelay: '-2.4s' }}
            d="M0 -6.5Q0.9 -0.9 6.5 0Q0.9 0.9 0 6.5Q-0.9 0.9 -6.5 0Q-0.9 -0.9 0 -6.5z"
            fill="#ffe9c9"
          />
        </g>
        <circle cx="1419" cy="20" r="0.9" fill="#ffe9c9" opacity="0.75" />
        <circle cx="932" cy="15" r="1.4" fill="#ffe9c9" opacity="0.75" />
      </g>
      <circle cx="1164" cy="122" r="1.9" fill="#ffe9c9" opacity="0.55" />
      <circle cx="-323" cy="141" r="1.9" fill="#ffe9c9" opacity="1" />
      <circle cx="-381" cy="114" r="1.4" fill="#ffe9c9" opacity="0.55" />
      <circle cx="-111" cy="93" r="1.1" fill="#ffe9c9" opacity="0.75" />
      <circle cx="779" cy="138" r="1.4" fill="#ffe9c9" opacity="0.55" />
      <circle cx="-461" cy="114" r="1.4" fill="#ffe9c9" opacity="0.55" />
      <circle cx="1407" cy="137" r="0.9" fill="#ffe9c9" opacity="1" />
      <circle cx="1355" cy="91" r="1.9" fill="#ffe9c9" opacity="0.55" />
      <g transform="translate(-385 139)">
        <path
          className="tw"
          style={{ animationDelay: '-2.8s' }}
          d="M0 -5Q0.7 -0.7 5 0Q0.7 0.7 0 5Q-0.7 0.7 -5 0Q-0.7 -0.7 0 -5z"
          fill="#ffe9c9"
        />
      </g>
      <circle cx="1374" cy="92" r="1.9" fill="#ffe9c9" opacity="0.55" />
      <circle cx="-464" cy="136" r="1.4" fill="#ffe9c9" opacity="0.75" />
      <circle cx="1146" cy="120" r="1.9" fill="#ffe9c9" opacity="0.55" />
      <g className="sw">
        <circle cx="1010" cy="178" r="245" fill="url(#na-m)" />
        <circle cx="1010" cy="178" r="98" fill="#ffe3b0" />
        <path
          d="M1044.3 86.2A98 98 0 0 1 961.0 262.9A122.5 122.5 0 0 0 1044.3 86.2z"
          fill="#f3b877"
          opacity=".55"
        />
        <ellipse cx="972.8" cy="150.6" rx="19.6" ry="17.2" fill="#f3b877" />
        <ellipse cx="1021.8" cy="207.4" rx="14.7" ry="12.9" fill="#f3b877" />
        <ellipse cx="990.4" cy="219.2" rx="8.8" ry="7.8" fill="#f3b877" />
        <ellipse cx="1039.4" cy="136.8" rx="9.8" ry="8.6" fill="#f3b877" />
        <ellipse cx="949.2" cy="193.7" rx="7.8" ry="6.9" fill="#f3b877" />
        <ellipse cx="1012" cy="168.2" rx="6.9" ry="6" fill="#f3b877" />
      </g>
      <g className="nl2">
        <g transform="translate(972 150)">
          <g className="vol" style={{ animationDelay: '-3s' }}>
            <g className="ond" style={{ animationDelay: '0.0s' }}>
              <g transform="scale(0.92)">
                <g className="bob" style={{ animationDelay: '0.00s' }}>
                  <g transform="translate(2.5 0)">
                    <g className="wg" style={{ animationDelay: '0.00s' }}>
                      <path
                        d="M0 -3C4 -8 8 -13 13 -14C20 -14 27 -10 32 -3C28 -4 25 -2 23.5 2C20 -1 16 0 14 5C11 1 7 1 4 6L0 5z"
                        fill="#3a1c3c"
                      />
                      <path
                        d="M13 -13.5L23 1M13 -13.5L14 4M13 -13.5L5 4"
                        fill="none"
                        stroke="#5a2f55"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                  <g transform="translate(-2.5 0) scale(-1 1)">
                    <g className="wg" style={{ animationDelay: '0.00s' }}>
                      <path
                        d="M0 -3C4 -8 8 -13 13 -14C20 -14 27 -10 32 -3C28 -4 25 -2 23.5 2C20 -1 16 0 14 5C11 1 7 1 4 6L0 5z"
                        fill="#3a1c3c"
                      />
                      <path
                        d="M13 -13.5L23 1M13 -13.5L14 4M13 -13.5L5 4"
                        fill="none"
                        stroke="#5a2f55"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                  <ellipse cx="0" cy="2" rx="4.6" ry="7" fill="#3a1c3c" />
                  <circle cx="0" cy="-6" r="4.8" fill="#3a1c3c" />
                  <path d="M-4.6 -7L-4.5 -14L-.5 -10zM4.6 -7L4.5 -14L.5 -10z" fill="#3a1c3c" />
                  <circle cx="-1.8" cy="-6.5" r="1.1" fill="#ffd98a" />
                  <circle cx="1.8" cy="-6.5" r="1.1" fill="#ffd98a" />
                </g>
              </g>
            </g>
          </g>
        </g>
        <g transform="translate(1010 112)">
          <g className="vol" style={{ animationDelay: '-9s' }}>
            <g className="ond" style={{ animationDelay: '-0.9s' }}>
              <g transform="scale(0.66)">
                <g className="bob" style={{ animationDelay: '-0.13s' }}>
                  <g transform="translate(2.5 0)">
                    <g className="wg" style={{ animationDelay: '-0.13s' }}>
                      <path
                        d="M0 -3C4 -8 8 -13 13 -14C20 -14 27 -10 32 -3C28 -4 25 -2 23.5 2C20 -1 16 0 14 5C11 1 7 1 4 6L0 5z"
                        fill="#3a1c3c"
                      />
                      <path
                        d="M13 -13.5L23 1M13 -13.5L14 4M13 -13.5L5 4"
                        fill="none"
                        stroke="#5a2f55"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                  <g transform="translate(-2.5 0) scale(-1 1)">
                    <g className="wg" style={{ animationDelay: '-0.13s' }}>
                      <path
                        d="M0 -3C4 -8 8 -13 13 -14C20 -14 27 -10 32 -3C28 -4 25 -2 23.5 2C20 -1 16 0 14 5C11 1 7 1 4 6L0 5z"
                        fill="#3a1c3c"
                      />
                      <path
                        d="M13 -13.5L23 1M13 -13.5L14 4M13 -13.5L5 4"
                        fill="none"
                        stroke="#5a2f55"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                  <ellipse cx="0" cy="2" rx="4.6" ry="7" fill="#3a1c3c" />
                  <circle cx="0" cy="-6" r="4.8" fill="#3a1c3c" />
                  <path d="M-4.6 -7L-4.5 -14L-.5 -10zM4.6 -7L4.5 -14L.5 -10z" fill="#3a1c3c" />
                  <circle cx="-1.8" cy="-6.5" r="1.1" fill="#ffd98a" />
                  <circle cx="1.8" cy="-6.5" r="1.1" fill="#ffd98a" />
                </g>
              </g>
            </g>
          </g>
        </g>
        <g transform="translate(1040 136)">
          <g className="vol" style={{ animationDelay: '-15s' }}>
            <g className="ond" style={{ animationDelay: '-1.8s' }}>
              <g transform="scale(0.8)">
                <g className="bob" style={{ animationDelay: '-0.26s' }}>
                  <g transform="translate(2.5 0)">
                    <g className="wg" style={{ animationDelay: '-0.26s' }}>
                      <path
                        d="M0 -3C4 -8 8 -13 13 -14C20 -14 27 -10 32 -3C28 -4 25 -2 23.5 2C20 -1 16 0 14 5C11 1 7 1 4 6L0 5z"
                        fill="#3a1c3c"
                      />
                      <path
                        d="M13 -13.5L23 1M13 -13.5L14 4M13 -13.5L5 4"
                        fill="none"
                        stroke="#5a2f55"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                  <g transform="translate(-2.5 0) scale(-1 1)">
                    <g className="wg" style={{ animationDelay: '-0.26s' }}>
                      <path
                        d="M0 -3C4 -8 8 -13 13 -14C20 -14 27 -10 32 -3C28 -4 25 -2 23.5 2C20 -1 16 0 14 5C11 1 7 1 4 6L0 5z"
                        fill="#3a1c3c"
                      />
                      <path
                        d="M13 -13.5L23 1M13 -13.5L14 4M13 -13.5L5 4"
                        fill="none"
                        stroke="#5a2f55"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                  <ellipse cx="0" cy="2" rx="4.6" ry="7" fill="#3a1c3c" />
                  <circle cx="0" cy="-6" r="4.8" fill="#3a1c3c" />
                  <path d="M-4.6 -7L-4.5 -14L-.5 -10zM4.6 -7L4.5 -14L.5 -10z" fill="#3a1c3c" />
                  <circle cx="-1.8" cy="-6.5" r="1.1" fill="#ffd98a" />
                  <circle cx="1.8" cy="-6.5" r="1.1" fill="#ffd98a" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
      <path
        d="M-1400 276h1390c140 -44 330 -10 520 -16s220 -36 400 -24 240 -36 380 -44 100 4 160 0v160H-1400z"
        fill="#7a3557"
      />
      <g className="h" transform="translate(850 268) scale(0.82 0.82)">
        <g>
          <use href="#na-w" />
        </g>
      </g>
      <g transform="translate(900 266) scale(0.8)">
        <rect x="-12" y="-14" width="24" height="15" fill="#a05a5e" />
        <path d="M-16 -13L0 -28L16 -13z" fill="#4a2548" />
        <rect x="-7" y="-10" width="5" height="6" fill="#ffc94d" />
        <rect x="3" y="-10" width="5" height="6" fill="#ffc94d" />
      </g>
      <g transform="translate(808 270) scale(0.66)">
        <rect x="-12" y="-14" width="24" height="15" fill="#a05a5e" />
        <path d="M-16 -13L0 -28L16 -13z" fill="#4a2548" />
        <rect x="-7" y="-10" width="5" height="6" fill="#ffc94d" />
        <rect x="3" y="-10" width="5" height="6" fill="#ffc94d" />
      </g>
      <path
        d="M749.5 265.4C759.2 267.8 757.9 275.2 748.2 272.9C754.1 277.4 742.7 282.1 736.9 277.6C737.8 281.2 726.7 281.0 725.8 277.3C723.5 281.1 713.3 278.7 715.6 274.9C712.0 276.4 705.2 267.8 708.8 266.3C700.2 266.0 699.8 259.8 708.4 260.1C704.3 258.4 708.8 251.3 712.9 253.0C711.0 250.2 724.3 245.6 726.2 248.4C727.2 244.1 738.3 245.3 737.3 249.6C743.9 244.4 754.3 250.7 747.7 255.9C752.8 255.1 754.7 264.6 749.5 265.4z"
        fill="#8f3b4e"
      />
      <path
        d="M1159.7 250.2C1166.2 251.3 1159.0 259.8 1152.5 258.7C1159.8 264.3 1146.4 271.0 1139.0 265.4C1140.0 270.9 1128.1 273.5 1127.1 268.1C1123.7 272.3 1104.4 267.7 1107.8 263.5C1099.5 266.3 1096.5 255.3 1104.8 252.5C1095.4 252.3 1092.1 246.2 1101.5 246.4C1091.6 242.9 1103.5 234.6 1113.4 238.0C1111.0 234.9 1123.6 232.0 1126.0 235.1C1127.5 231.0 1146.8 229.8 1145.3 234.0C1151.8 229.8 1157.9 238.5 1151.4 242.7C1156.9 241.9 1165.2 249.4 1159.7 250.2z"
        fill="#8f3b4e"
      />
      <path
        d="M1187.9 248.8C1196.4 250.1 1189.3 258.6 1180.8 257.3C1183.6 259.2 1176.5 262.1 1173.7 260.3C1174.3 262.7 1161.2 264.4 1160.5 262.0C1158.3 264.5 1147.6 260.1 1149.8 257.6C1143.3 259.6 1134.3 255.5 1140.8 253.5C1130.8 253.5 1133.3 246.4 1143.3 246.4C1137.7 244.3 1142.8 237.6 1148.4 239.7C1143.7 234.6 1153.2 231.3 1157.9 236.4C1158.0 231.6 1170.7 233.3 1170.6 238.1C1174.6 235.4 1188.4 240.9 1184.3 243.7C1193.7 242.1 1197.2 247.2 1187.9 248.8z"
        fill="#a8493f"
      />
      <path
        d="M1263.4 238.3C1274.6 239.9 1264.1 247.8 1252.9 246.2C1258.6 250.2 1247.3 258.1 1241.6 254.1C1243.4 261.7 1228.0 262.5 1226.2 255.0C1222.7 260.2 1209.5 256.3 1213.0 251.1C1202.4 255.5 1190.4 248.2 1201.0 243.8C1189.5 244.2 1191.2 234.3 1202.7 233.9C1195.2 231.0 1203.0 221.1 1210.5 224.0C1205.7 217.6 1220.7 213.3 1225.5 219.8C1226.7 215.3 1245.3 217.8 1244.0 222.2C1250.3 218.1 1260.8 224.8 1254.5 228.9C1264.0 227.4 1273.0 236.8 1263.4 238.3z"
        fill="#8f3b4e"
      />
      <path
        d="M-267.4 270.4C-258.6 271.5 -261.8 278.6 -270.5 277.5C-264.4 281.1 -282.5 290.2 -288.7 286.6C-288.0 290.3 -304.3 289.9 -305.0 286.2C-310.6 292.5 -326.6 289.7 -321.0 283.3C-330.6 287.0 -339.1 279.9 -329.5 276.2C-343.8 276.7 -350.9 267.0 -336.6 266.4C-345.8 263.7 -331.5 253.7 -322.3 256.3C-328.1 248.8 -308.4 243.7 -302.7 251.2C-300.3 243.4 -283.9 243.9 -286.2 251.6C-276.3 245.3 -257.8 253.1 -267.7 259.4C-260.7 258.2 -260.4 269.3 -267.4 270.4z"
        fill="#8f3b4e"
      />
      <path
        d="M-221.1 273.6C-210.5 275.0 -220.2 282.3 -230.8 280.9C-225.6 283.8 -232.3 288.1 -237.4 285.2C-235.6 289.3 -249.6 291.6 -251.5 287.5C-255.4 292.5 -272.4 291.1 -268.5 286.0C-275.4 288.6 -282.0 280.7 -275.2 278.1C-284.9 278.2 -287.6 270.5 -277.9 270.4C-284.2 268.3 -270.4 261.6 -264.1 263.7C-266.2 260.5 -253.7 257.1 -251.6 260.3C-249.9 254.1 -239.5 254.7 -241.1 261.0C-236.1 257.3 -223.8 261.8 -228.8 265.4C-217.2 263.4 -209.5 271.5 -221.1 273.6z"
        fill="#a8493f"
      />
      <path
        d="M700 276c42 -14 105 -4 147 -9s105 -12 151 -2s84 -6 122 10c-84 10 -147 2 -210 7s-168 6 -210 -6z"
        fill="#f2b9a8"
        opacity="0.35"
      />
      <path
        d="M1080 264c38 -14 95 -4 133 -9s95 -12 137 -2s76 -6 110 10c-76 10 -133 2 -190 7s-152 6 -190 -6z"
        fill="#f2b9a8"
        opacity="0.3"
      />
      <path
        d="M-600 276c56 -14 140 -4 196 -9s140 -12 202 -2s112 -6 162 10c-112 10 -196 2 -280 7s-224 6 -280 -6z"
        fill="#f2b9a8"
        opacity="0.3"
      />
      <path
        d="M-1400 300h1390c150 -24 330 8 520 -2s260 -28 440 -20 320 -10 500 -20v180H-1400z"
        fill="#5a2748"
      />
      <path
        d="M-1400 330h1390c150 -14 330 6 520 4s260 -22 440 -18 320 -4 500 -12v170H-1400z"
        fill="#45203f"
      />
      <path d="M-1400 356c600 -20 900 20 1500 6s700 -34 1350 -20v130H-1400z" fill="#3a1b38" />
      <g className="md">
        <ellipse cx="628" cy="316" rx="60" ry="34" fill="url(#na-l)" />
        <g className="h" transform="translate(628 326) scale(0.75 0.75)">
          <g>
            <use href="#na-q" />
          </g>
        </g>
      </g>
      <ellipse cx="744" cy="312" rx="70" ry="40" fill="url(#na-l)" />
      <g className="h" transform="translate(744 328) scale(0.95 0.95)">
        <g>
          <use href="#na-p" />
        </g>
      </g>
      {isMainGroupVisible ? (
        <g className="mn">
          <path
            d="M1356 206C1290 196 1230 214 1168 204C1120 198 1084 210 1040 214"
            fill="none"
            stroke="#3a2140"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M1180 206c-16 -14 -30 -14 -44 -26M1240 208c-10 12 -24 14 -34 26M1100 206c-10 -10 -22 -10 -30 -18M1042 214l-16 -4M1042 214l-14 6"
            fill="none"
            stroke="#3a2140"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <use href="#na-f" fill="#e8663c" transform="translate(1136 178) rotate(20) scale(1.1)" />
          <use href="#na-f" fill="#f2a63d" transform="translate(1206 240) rotate(100) scale(1.1)" />
          <use href="#na-f" fill="#c43d4e" transform="translate(1068 186) rotate(50) scale(1)" />
          <use
            href="#na-f"
            fill="#f2a63d"
            transform="translate(1026 222) rotate(200) scale(0.95)"
          />
          <g className="h" transform="translate(1104 203) scale(1.12 1.12)">
            <g>
              <use href="#na-o" />
            </g>
          </g>
          <ellipse cx="1050" cy="312" rx="100" ry="50" fill="url(#na-l)" />
          <ellipse cx="1150" cy="312" rx="90" ry="46" fill="url(#na-l)" />
          <g className="h" transform="translate(1046 330) scale(1.12 1.12)">
            <g>
              <use href="#na-p" />
            </g>
          </g>
          <g className="h" transform="translate(1106 332) scale(0.8 0.8)">
            <g>
              <use href="#na-q" />
            </g>
          </g>
          <g className="h" transform="translate(1168 330) scale(1 1)">
            <g>
              <use href="#na-q" />
            </g>
          </g>
        </g>
      ) : null}
      <g transform="translate(1376 340) scale(1.22 1.22)">
        <g>
          <use href="#na-n" />
        </g>
      </g>
      <ellipse cx="1284" cy="318" rx="80" ry="44" fill="url(#na-l)" />
      <g className="h" transform="translate(1284 336) scale(0.92 0.92)">
        <g>
          <use href="#na-p" />
        </g>
      </g>
      <use href="#na-f" fill="#f2a63d" transform="translate(835 422) rotate(270) scale(0.68)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(1221 433) rotate(208) scale(0.74)" />
      <use href="#na-f" fill="#e8663c" transform="translate(32 348) rotate(63) scale(0.76)" />
      <use href="#na-f" fill="#e8663c" transform="translate(1224 364) rotate(38) scale(0.51)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(-123 439) rotate(243) scale(0.52)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(33 380) rotate(162) scale(0.66)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(565 346) rotate(267) scale(0.52)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(1352 405) rotate(177) scale(0.79)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1421 419) rotate(18) scale(0.63)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(-25 347) rotate(192) scale(0.62)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(893 419) rotate(26) scale(0.67)" />
      <use href="#na-f" fill="#e8663c" transform="translate(3 407) rotate(245) scale(0.55)" />
      <use href="#na-f" fill="#e8663c" transform="translate(1250 431) rotate(188) scale(0.63)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(-311 401) rotate(5) scale(0.55)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(1247 426) rotate(349) scale(0.7)" />
      <use href="#na-f" fill="#e8663c" transform="translate(1308 364) rotate(36) scale(0.72)" />
      <use href="#na-f" fill="#e8663c" transform="translate(877 429) rotate(94) scale(0.72)" />
      <use href="#na-f" fill="#e8663c" transform="translate(-186 428) rotate(198) scale(0.77)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(73 437) rotate(21) scale(0.71)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(-97 392) rotate(307) scale(0.7)" />
      <use href="#na-f" fill="#e8663c" transform="translate(-318 395) rotate(315) scale(0.7)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1396 428) rotate(229) scale(0.73)" />
      <use href="#na-f" fill="#e8663c" transform="translate(-242 383) rotate(12) scale(0.64)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(993 389) rotate(167) scale(0.58)" />
      <use href="#na-f" fill="#e8663c" transform="translate(560 381) rotate(230) scale(0.71)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(64 369) rotate(156) scale(0.82)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(93 365) rotate(74) scale(0.81)" />
      <use href="#na-f" fill="#e8663c" transform="translate(934 438) rotate(221) scale(0.85)" />
      <use href="#na-f" fill="#e8663c" transform="translate(1264 376) rotate(348) scale(0.59)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1001 390) rotate(340) scale(0.65)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1258 349) rotate(188) scale(0.78)" />
      <use href="#na-f" fill="#e8663c" transform="translate(1328 439) rotate(48) scale(0.83)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(-370 420) rotate(25) scale(0.79)" />
      <use href="#na-f" fill="#e8663c" transform="translate(-199 433) rotate(337) scale(0.81)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1237 360) rotate(310) scale(0.67)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1326 379) rotate(4) scale(0.6)" />
      <use href="#na-f" fill="#e8663c" transform="translate(1235 380) rotate(19) scale(0.62)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(1279 434) rotate(101) scale(0.69)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1377 393) rotate(272) scale(0.75)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(758 422) rotate(28) scale(0.82)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(87 383) rotate(187) scale(0.83)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1296 363) rotate(211) scale(0.84)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(53 432) rotate(91) scale(0.58)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(901 436) rotate(107) scale(0.76)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(51 358) rotate(314) scale(0.58)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(956 424) rotate(135) scale(0.58)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1052 421) rotate(112) scale(0.76)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(-161 374) rotate(100) scale(0.79)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(1325 381) rotate(170) scale(0.79)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(60 417) rotate(234) scale(0.63)" />
      <use href="#na-f" fill="#e8663c" transform="translate(1391 416) rotate(74) scale(0.59)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(-169 365) rotate(253) scale(0.67)" />
      <use href="#na-f" fill="#c43d4e" transform="translate(1368 425) rotate(356) scale(0.6)" />
      <use href="#na-f" fill="#f2a63d" transform="translate(1233 402) rotate(275) scale(0.66)" />
      <g className="lt">
        <g transform="translate(14 356) scale(0.62 0.62)">
          <g>
            <use href="#na-n" />
          </g>
        </g>
        <ellipse cx="70" cy="344" rx="54" ry="34" fill="url(#na-l)" />
        <g className="h" transform="translate(70 352) scale(0.72 0.72)">
          <g>
            <use href="#na-q" />
          </g>
        </g>
      </g>
      <g className="xt">
        <g transform="translate(-360 354) scale(1.2 1.2)">
          <g>
            <use href="#na-n" />
          </g>
        </g>
        <ellipse cx="-250" cy="340" rx="100" ry="50" fill="url(#na-l)" />
        <g className="h" transform="translate(-262 356) scale(1.1 1.1)">
          <g>
            <use href="#na-p" />
          </g>
        </g>
        <g className="h" transform="translate(-206 356) scale(0.8 0.8)">
          <g>
            <use href="#na-q" />
          </g>
        </g>
      </g>
      <g transform="translate(600 0)">
        <g className="fl lf" style={{ animationDelay: '-1s', animationDuration: '13s' }}>
          <use href="#na-f" fill="#e8663c" transform="translate(0 0) rotate(0) scale(0.9)" />
        </g>
      </g>
      <g transform="translate(735 0)">
        <g className="fl lf" style={{ animationDelay: '-10s', animationDuration: '12s' }}>
          <use href="#na-f" fill="#f2a63d" transform="translate(0 0) rotate(40) scale(1.1)" />
        </g>
      </g>
      <g transform="translate(862 0)">
        <g className="fl lf" style={{ animationDelay: '-8s', animationDuration: '16s' }}>
          <use href="#na-f" fill="#c43d4e" transform="translate(0 0) rotate(80) scale(0.8)" />
        </g>
      </g>
      <g transform="translate(990 0)">
        <g className="fl lf" style={{ animationDelay: '-5s', animationDuration: '15s' }}>
          <use href="#na-f" fill="#e8663c" transform="translate(0 0) rotate(120) scale(0.9)" />
        </g>
      </g>
      <g transform="translate(1115 0)">
        <g className="fl lf" style={{ animationDelay: '-9s', animationDuration: '14s' }}>
          <use href="#na-f" fill="#f2a63d" transform="translate(0 0) rotate(160) scale(1.1)" />
        </g>
      </g>
      <g transform="translate(1240 0)">
        <g className="fl lf" style={{ animationDelay: '-4s', animationDuration: '13s' }}>
          <use href="#na-f" fill="#c43d4e" transform="translate(0 0) rotate(200) scale(0.8)" />
        </g>
      </g>
      <g transform="translate(1352 0)">
        <g className="fl lf" style={{ animationDelay: '-11s', animationDuration: '12s' }}>
          <use href="#na-f" fill="#e8663c" transform="translate(0 0) rotate(240) scale(0.9)" />
        </g>
      </g>
      <g transform="translate(540 0)">
        <g className="fl lf" style={{ animationDelay: '-8s', animationDuration: '16s' }}>
          <use href="#na-f" fill="#f2a63d" transform="translate(0 0) rotate(280) scale(1.1)" />
        </g>
      </g>
      <g transform="translate(30 0)">
        <g className="fl lf" style={{ animationDelay: '-4s', animationDuration: '14s' }}>
          <use href="#na-f" fill="#c43d4e" transform="translate(0 0) rotate(320) scale(0.8)" />
        </g>
      </g>
    </svg>
  )
}
