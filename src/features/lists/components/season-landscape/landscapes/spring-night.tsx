import type { LandscapeProps } from './landscape-props'

export function SpringNight({ isMainGroupVisible }: LandscapeProps): React.JSX.Element {
  return (
    <svg
      className="sn"
      viewBox="0 0 1440 456"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="np-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d7f92" stopOpacity="0" />
          <stop offset="1" stopColor="#5a9f9f" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="np-m">
          <stop offset="0" stopColor="#fff3cf" stopOpacity="0.5" />
          <stop offset=".45" stopColor="#fff3cf" stopOpacity="0.17" />
          <stop offset="1" stopColor="#fff3cf" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="np-f">
          <stop offset="0" stopColor="#f6f07a" stopOpacity="0.85" />
          <stop offset=".45" stopColor="#f6f07a" stopOpacity="0.30" />
          <stop offset="1" stopColor="#f6f07a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="np-l">
          <stop offset="0" stopColor="#ffb648" stopOpacity="0.8" />
          <stop offset=".45" stopColor="#ffb648" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffb648" stopOpacity="0" />
        </radialGradient>
        <g id="np-s">
          <path
            d="M-2.8 -137.7C12.9 -135.3 7.5 -120.4 -8.2 -122.8C4.8 -114.7 -8.0 -104.4 -21.1 -112.6C-18.6 -100.7 -53.7 -94.9 -56.2 -106.7C-61.0 -101.2 -78.9 -112.0 -74.0 -117.5C-87.4 -112.7 -99.1 -124.0 -85.7 -128.8C-101.8 -128.4 -100.6 -140.7 -84.4 -141.1C-97.7 -145.8 -93.4 -162.7 -80.2 -158.0C-85.2 -164.7 -52.0 -172.9 -47.0 -166.2C-44.0 -175.1 -20.6 -167.5 -23.6 -158.6C-16.7 -163.1 1.6 -157.3 -5.3 -152.8C13.3 -157.1 15.7 -142.0 -2.8 -137.7z"
            fill="#1e5a57"
          />
          <path
            d="M58.4 -151.2C71.8 -148.7 69.2 -135.0 55.9 -137.5C67.6 -130.0 40.5 -116.2 28.8 -123.8C30.2 -115.9 -4.5 -116.9 -5.9 -124.7C-14.7 -114.6 -36.8 -120.2 -28.0 -130.3C-39.3 -125.8 -50.5 -141.3 -39.3 -145.8C-54.5 -145.8 -63.9 -161.5 -48.7 -161.6C-66.9 -166.9 -46.1 -177.1 -27.8 -171.9C-33.6 -178.7 -5.2 -188.9 0.6 -182.1C3.5 -192.1 30.8 -190.9 27.8 -181.0C43.8 -191.6 70.1 -184.0 54.1 -173.4C65.9 -175.4 70.2 -153.2 58.4 -151.2z"
            fill="#1e5a57"
          />
          <path
            d="M94.7 -138.9C105.7 -136.8 101.5 -116.8 90.4 -118.8C97.7 -113.5 81.3 -107.1 74.0 -112.4C76.8 -104.0 54.2 -99.9 51.3 -108.4C47.8 -102.0 24.4 -105.3 27.9 -111.7C16.3 -107.0 -6.0 -125.5 5.6 -130.2C-16.7 -131.3 -14.7 -147.7 7.6 -146.6C-3.9 -150.8 11.7 -158.0 23.2 -153.8C19.8 -158.8 49.4 -171.0 52.8 -166.0C54.8 -172.4 75.4 -171.1 73.4 -164.7C81.0 -170.3 102.5 -157.2 94.8 -151.6C112.1 -155.5 111.9 -142.8 94.7 -138.9z"
            fill="#1e5a57"
          />
          <ellipse cx="4" cy="2" rx="46" ry="7" fill="#0f2233" opacity=".4" />
          <path
            d="M-26 3C-12 -4 -14 -20 -13 -44C-12 -74 -24 -96 -40 -118L-32 -124C-18 -108 -8 -100 -2 -88C0 -108 -2 -128 -8 -146L4 -148C10 -130 14 -112 14 -92C22 -106 38 -114 54 -128L60 -121C44 -104 26 -92 20 -70C16 -44 18 -12 34 3C22 1 14 -4 6 -3C-4 -2 -12 2 -26 3z"
            fill="#54435f"
          />
          <path
            d="M14 -92C22 -106 38 -114 54 -128L60 -121C44 -104 26 -92 20 -70C16 -44 18 -12 34 3C22 1 14 -4 6 -3C10 -30 4 -60 14 -92z"
            fill="#3a2f4a"
          />
          <path
            d="M-6 -12c4 -20 0 -36 0 -56M-2 -70q4 -8 0 -16"
            fill="none"
            stroke="#75607d"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-0.3 -144.7C12.8 -143.0 15.2 -131.1 2.1 -132.8C8.5 -129.6 -16.8 -122.5 -23.2 -125.7C-20.7 -119.6 -38.7 -118.4 -41.2 -124.6C-44.9 -119.3 -69.6 -120.2 -65.9 -125.4C-79.6 -119.6 -88.1 -131.1 -74.4 -136.9C-90.2 -136.6 -93.4 -149.5 -77.7 -149.7C-87.8 -153.6 -71.2 -164.3 -61.0 -160.5C-64.0 -164.8 -49.0 -171.6 -46.1 -167.4C-44.3 -173.7 -19.6 -173.2 -21.3 -166.8C-14.3 -171.4 -0.1 -159.8 -7.2 -155.2C2.4 -156.8 9.3 -146.3 -0.3 -144.7z"
            fill="#2d7d6c"
          />
          <path
            d="M58.3 -163.6C76.9 -162.0 62.7 -151.4 44.0 -153.0C53.0 -147.7 31.7 -135.4 22.8 -140.8C23.3 -132.6 -3.2 -133.2 -3.8 -141.3C-13.0 -134.1 -36.0 -139.1 -26.8 -146.3C-38.4 -143.4 -51.4 -154.2 -39.8 -157.1C-60.0 -157.2 -51.6 -167.6 -31.5 -167.5C-49.2 -172.8 -45.4 -184.4 -27.7 -179.0C-32.0 -183.8 1.5 -191.1 5.8 -186.4C9.6 -197.2 29.9 -194.0 26.1 -183.2C40.3 -190.8 64.1 -180.4 50.0 -172.9C68.0 -175.3 76.4 -166.1 58.3 -163.6z"
            fill="#2d7d6c"
          />
          <path
            d="M91.7 -146.6C102.1 -145.6 98.3 -132.1 87.9 -133.2C97.8 -127.7 72.6 -121.3 62.7 -126.8C64.2 -121.0 49.2 -116.5 47.7 -122.3C41.0 -113.6 16.3 -118.7 23.0 -127.4C10.0 -123.1 2.4 -136.3 15.3 -140.6C2.5 -140.6 -4.5 -147.8 8.4 -147.7C-4.4 -151.1 6.2 -162.8 19.0 -159.5C14.7 -163.5 35.9 -170.1 40.3 -166.0C41.4 -170.6 71.1 -168.8 70.0 -164.2C80.3 -170.3 95.7 -162.2 85.4 -156.2C98.6 -158.8 104.8 -149.2 91.7 -146.6z"
            fill="#2d7d6c"
          />
          <path
            d="M-21.3 -150.7C-11.1 -149.0 -17.9 -144.5 -28.0 -146.2C-26.1 -144.3 -46.4 -140.1 -48.2 -142.0C-50.4 -139.7 -63.7 -140.6 -61.6 -142.8C-68.3 -141.3 -73.1 -151.4 -66.3 -153.0C-74.5 -154.7 -70.2 -160.6 -62.0 -158.9C-64.4 -161.7 -46.2 -164.1 -43.8 -161.3C-40.9 -164.0 -27.9 -162.4 -30.7 -159.7C-21.9 -161.1 -12.4 -152.1 -21.3 -150.7z"
            fill="#4fa583"
          />
          <path
            d="M23.5 -171.2C31.3 -169.6 23.0 -163.3 15.2 -164.9C17.0 -163.0 3.9 -158.9 2.1 -160.8C-0.7 -158.0 -24.1 -161.1 -21.3 -164.0C-30.8 -162.3 -41.0 -169.0 -31.6 -170.7C-40.2 -171.4 -27.8 -178.2 -19.1 -177.5C-23.0 -180.5 -3.9 -184.4 -0.1 -181.4C3.9 -184.4 26.9 -182.9 23.0 -180.0C28.3 -180.8 28.8 -172.0 23.5 -171.2z"
            fill="#4fa583"
          />
          <path
            d="M70.7 -152.9C77.7 -151.9 70.9 -144.4 63.9 -145.4C65.6 -143.4 43.9 -140.8 42.2 -142.7C37.8 -139.5 24.5 -142.6 28.9 -145.8C22.4 -144.7 14.3 -150.3 20.8 -151.3C12.3 -152.6 19.5 -160.5 27.9 -159.2C25.5 -161.3 41.9 -164.3 44.3 -162.2C46.2 -164.0 65.6 -159.8 63.7 -157.9C68.9 -158.8 75.9 -153.7 70.7 -152.9z"
            fill="#4fa583"
          />
          <g className="sway" style={{ animationDelay: '0.0s' }}>
            <path
              d="M-85 -128q-12 31 -10 87M-73 -134q-10 32 -9 91M-64 -137q-9 31 -8 87M-53 -141q-8 26 -6 74M-44 -144q-6 35 -5 99M-35 -146q-5 30 -4 85M-23 -148q-3 24 -3 69M-14 -149q-2 20 -2 57M3 -150q0 25 0 73M13 -149q2 28 2 79M25 -148q3 23 3 66M33 -147q5 28 4 80M44 -144q6 35 5 99M56 -140q8 37 7 106M62 -138q9 34 7 97M77 -132q11 37 9 107M87 -127q12 40 10 114"
              fill="none"
              stroke="#1e5a57"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g className="sway" style={{ animationDelay: '-1.1s' }}>
            <path
              d="M-88 -126q-12 41 -10 118M-75 -133q-11 35 -9 101M-61 -139q-9 34 -7 98M-53 -141q-7 28 -6 79M-41 -145q-6 31 -5 88M-25 -148q-4 31 -3 88M-18 -149q-3 24 -2 70M-4 -150q-1 21 -0 59M5 -150q1 19 1 53M15 -149q2 25 2 73M30 -147q4 29 4 82M39 -145q6 34 5 97M53 -142q7 27 6 76M60 -139q9 38 7 108M78 -131q11 40 9 114M87 -127q12 33 10 94"
              fill="none"
              stroke="#2d7d6c"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g className="sway" style={{ animationDelay: '-2.2s' }}>
            <path
              d="M-88 -126q-12 32 -11 92M-72 -134q-10 39 -9 112M-50 -142q-7 34 -6 97M-42 -145q-6 26 -5 75M-25 -148q-4 31 -3 90M-11 -150q-2 13 -1 39M9 -150q1 12 1 35M27 -148q4 24 3 70M39 -145q5 25 5 71M50 -142q7 25 6 71M67 -136q10 28 8 80M80 -130q11 41 10 118"
              fill="none"
              stroke="#4fa583"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g className="sway" style={{ animationDelay: '-3.3s' }}>
            <path
              d="M-81 -130q-11 40 -10 114M-42 -145q-6 32 -5 91M-12 -150q-2 14 -1 41M22 -148q3 29 3 81M47 -143q7 32 6 92M81 -130q11 35 10 101"
              fill="none"
              stroke="#86cf9f"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
        <g id="np-r">
          <path
            d="M-16 0q-2 -30 -14 -46M-8 0q0 -34 -4 -58M4 0q4 -34 16 -52M14 0q4 -22 18 -32"
            fill="none"
            stroke="#2d7d6c"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(-14 0) scale(1)">
            <path
              d="M0 0Q3 -25.0 2 -50"
              fill="none"
              stroke="#4fa583"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 -48v-15"
              fill="none"
              stroke="#8a5a3b"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 -64v-7"
              fill="none"
              stroke="#4fa583"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g transform="translate(0 0) scale(1)">
            <path
              d="M0 0Q3 -33.0 2 -66"
              fill="none"
              stroke="#4fa583"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 -64v-15"
              fill="none"
              stroke="#8a5a3b"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 -80v-7"
              fill="none"
              stroke="#4fa583"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g transform="translate(14 0) scale(1)">
            <path
              d="M0 0Q3 -22.0 2 -44"
              fill="none"
              stroke="#4fa583"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 -42v-15"
              fill="none"
              stroke="#8a5a3b"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 -58v-7"
              fill="none"
              stroke="#4fa583"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
        <g id="np-n">
          <ellipse cx="0" cy="2" rx="25" ry="6" fill="#0f2a3e" opacity=".45" />
          <path d="M0 0L18 -4A24 7 0 1 1 8 -6.5z" fill="#3f9a78" />
          <path d="M-20 -1A24 7 0 0 1 -2 -6A20 5 0 0 0 -20 -1z" fill="#7fd0a0" />
        </g>
        <g id="np-o">
          <ellipse cx="0" cy="2" rx="25" ry="6" fill="#0f2a3e" opacity=".45" />
          <path d="M0 0L18 -4A24 7 0 1 1 8 -6.5z" fill="#3f9a78" />
          <path d="M-20 -1A24 7 0 0 1 -2 -6A20 5 0 0 0 -20 -1z" fill="#7fd0a0" />
          <path
            d="M-13 -6c-1 -8 3 -10 6 -11c4 3 5 8 4 12zM13 -6c1 -8 -3 -10 -6 -11c-4 3 -5 8 -4 12z"
            fill="#c0668e"
          />
          <path
            d="M-9 -5c-3 -9 1 -15 4 -17c4 4 5 12 3 18zM9 -5c3 -9 -1 -15 -4 -17c-4 4 -5 12 -3 18z"
            fill="#e58fb0"
          />
          <path d="M0 -4c-7 -7 -6 -16 0 -21c6 5 7 14 0 21z" fill="#ffd3e0" />
          <circle cx="0" cy="-7" r="2.5" fill="#f2bf3d" />
        </g>
        <g id="np-w">
          <ellipse cx="0" cy="2" rx="25" ry="6" fill="#0f2a3e" opacity=".45" />
          <path d="M0 0L18 -4A24 7 0 1 1 8 -6.5z" fill="#3f9a78" />
          <path d="M-20 -1A24 7 0 0 1 -2 -6A20 5 0 0 0 -20 -1z" fill="#7fd0a0" />
          <path
            d="M-13 -6c-1 -8 3 -10 6 -11c4 3 5 8 4 12zM13 -6c1 -8 -3 -10 -6 -11c-4 3 -5 8 -4 12z"
            fill="#b9a4e0"
          />
          <path
            d="M-9 -5c-3 -9 1 -15 4 -17c4 4 5 12 3 18zM9 -5c3 -9 -1 -15 -4 -17c-4 4 -5 12 -3 18z"
            fill="#d9c9f5"
          />
          <path d="M0 -4c-7 -7 -6 -16 0 -21c6 5 7 14 0 21z" fill="#fffaf0" />
          <circle cx="0" cy="-7" r="2.5" fill="#f2bf3d" />
        </g>
        <g id="np-c">
          <ellipse cx="0" cy="1" rx="19" ry="4" fill="#0f2a3e" opacity=".4" />
          <path d="M-20 0c-4 -9 2 -16 8 -14l24 0c6 -2 12 5 8 14z" fill="#4f9f45" />
          <path
            d="M0 -30c14 0 17 9 16 18c-1 8 -8 12 -16 12s-15 -4 -16 -12c-1 -9 2 -18 16 -18z"
            fill="#74c25a"
          />
          <ellipse cx="0" cy="-7" rx="10" ry="6.5" fill="#d8efb0" />
          <circle cx="-8" cy="-30" r="6.4" fill="#74c25a" />
          <circle cx="8" cy="-30" r="6.4" fill="#74c25a" />
          <circle cx="-8" cy="-31" r="4.2" fill="#fffaf0" />
          <circle cx="8" cy="-31" r="4.2" fill="#fffaf0" />
          <circle cx="-7.4" cy="-31" r="2.3" fill="#1c1a33" />
          <circle cx="8.6" cy="-31" r="2.3" fill="#1c1a33" />
          <path
            d="M-8 -19q8 6 16 0"
            fill="none"
            stroke="#2f6b2c"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx="-12" cy="-20" rx="2.6" ry="1.6" fill="#f7a6b8" />
          <ellipse cx="12" cy="-20" rx="2.6" ry="1.6" fill="#f7a6b8" />
          <path
            d="M-14 0l-6 1M-12 0l-2 2M14 0l6 1M12 0l2 2"
            fill="none"
            stroke="#74c25a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g id="np-p">
          <path
            d="M-92 4C-60 -34 -30 -44 0 -44S60 -34 92 4L78 6C50 -22 26 -30 0 -30S-50 -22 -78 6z"
            fill="#b8455a"
          />
          <path
            d="M-78 6C-50 -22 -26 -30 0 -30S50 -22 78 6l-6 0C46 -16 24 -24 0 -24S-46 -16 -72 6z"
            fill="#7c2a45"
          />
          <path
            d="M-74 -10v-24M-50 -28v-24M-26 -39v-24M0 -43v-24M26 -39v-24M50 -28v-24M74 -10v-24"
            fill="none"
            stroke="#d9637a"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-80 -28C-54 -58 -28 -66 0 -66S54 -58 80 -28"
            fill="none"
            stroke="#d9637a"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-76 -20C-52 -46 -26 -54 0 -54S52 -46 76 -20"
            fill="none"
            stroke="#8f3350"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="-74" cy="-36" r="3.4" fill="#f2bf3d" />
          <circle cx="-50" cy="-54" r="3.4" fill="#f2bf3d" />
          <circle cx="-26" cy="-65" r="3.4" fill="#f2bf3d" />
          <circle cx="0" cy="-69" r="3.4" fill="#f2bf3d" />
          <circle cx="26" cy="-65" r="3.4" fill="#f2bf3d" />
          <circle cx="50" cy="-54" r="3.4" fill="#f2bf3d" />
          <circle cx="74" cy="-36" r="3.4" fill="#f2bf3d" />
        </g>
        <g id="np-t">
          <path
            d="M0 -16v6"
            fill="none"
            stroke="#1c1a33"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M-9 -8c-5 5 -5 13 0 18h18c5 -5 5 -13 0 -18z" fill="#ffb648" />
          <path
            d="M-4 -8c-3 6 -3 12 0 18M4 -8c3 6 3 12 0 18"
            fill="none"
            stroke="#e88a2c"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="-7" y="-11" width="14" height="4" fill="#7c2a45" rx="1" />
          <rect x="-7" y="9" width="14" height="3.5" fill="#7c2a45" rx="1" />
        </g>
      </defs>
      <path d="M-1400 60H1450v250H-1400z" fill="url(#np-g)" />
      <g className="cl">
        <g transform="translate(1108 25)">
          <path
            className="tw"
            style={{ animationDelay: '-3.0s' }}
            d="M0 -5Q0.7 -0.7 5 0Q0.7 0.7 0 5Q-0.7 0.7 -5 0Q-0.7 -0.7 0 -5z"
            fill="#fff6dc"
          />
        </g>
        <circle cx="1106" cy="29" r="0.9" fill="#fff6dc" opacity="0.75" />
        <circle cx="862" cy="37" r="1.9" fill="#fff6dc" opacity="1" />
        <circle cx="120" cy="81" r="1.9" fill="#fff6dc" opacity="1" />
        <circle cx="713" cy="71" r="1.4" fill="#fff6dc" opacity="1" />
        <g transform="translate(-14 8)">
          <path
            className="tw"
            style={{ animationDelay: '-0.9s' }}
            d="M0 -6.5Q0.9 -0.9 6.5 0Q0.9 0.9 0 6.5Q-0.9 0.9 -6.5 0Q-0.9 -0.9 0 -6.5z"
            fill="#fff6dc"
          />
        </g>
        <circle cx="-416" cy="59" r="1.4" fill="#fff6dc" opacity="1" />
        <circle cx="1224" cy="43" r="1.9" fill="#fff6dc" opacity="0.55" />
        <circle cx="1384" cy="48" r="1.1" fill="#fff6dc" opacity="0.75" />
        <circle cx="-360" cy="10" r="1.1" fill="#fff6dc" opacity="0.75" />
        <circle cx="1365" cy="7" r="1.9" fill="#fff6dc" opacity="0.55" />
        <circle cx="689" cy="11" r="1.4" fill="#fff6dc" opacity="0.75" />
        <circle cx="448" cy="85" r="1.4" fill="#fff6dc" opacity="0.55" />
        <circle cx="677" cy="82" r="1.9" fill="#fff6dc" opacity="0.55" />
        <circle cx="1123" cy="62" r="0.9" fill="#fff6dc" opacity="0.75" />
        <circle cx="1106" cy="63" r="1.4" fill="#fff6dc" opacity="0.75" />
        <g transform="translate(307 82)">
          <path
            className="tw"
            style={{ animationDelay: '-3.2s' }}
            d="M0 -5Q0.7 -0.7 5 0Q0.7 0.7 0 5Q-0.7 0.7 -5 0Q-0.7 -0.7 0 -5z"
            fill="#fff6dc"
          />
        </g>
        <circle cx="949" cy="58" r="1.1" fill="#fff6dc" opacity="0.75" />
      </g>
      <circle cx="-238" cy="153" r="0.9" fill="#fff6dc" opacity="0.55" />
      <circle cx="-294" cy="176" r="1.9" fill="#fff6dc" opacity="1" />
      <circle cx="1247" cy="114" r="1.1" fill="#fff6dc" opacity="1" />
      <circle cx="1066" cy="133" r="0.9" fill="#fff6dc" opacity="0.75" />
      <circle cx="1065" cy="185" r="1.1" fill="#fff6dc" opacity="0.75" />
      <circle cx="-257" cy="172" r="1.9" fill="#fff6dc" opacity="0.75" />
      <g transform="translate(1119 125)">
        <path
          className="tw"
          style={{ animationDelay: '-0.6s' }}
          d="M0 -5Q0.7 -0.7 5 0Q0.7 0.7 0 5Q-0.7 0.7 -5 0Q-0.7 -0.7 0 -5z"
          fill="#fff6dc"
        />
      </g>
      <circle cx="598" cy="91" r="0.9" fill="#fff6dc" opacity="1" />
      <circle cx="-346" cy="156" r="0.9" fill="#fff6dc" opacity="0.55" />
      <circle cx="788" cy="166" r="1.4" fill="#fff6dc" opacity="0.55" />
      <circle cx="1064" cy="112" r="1.1" fill="#fff6dc" opacity="1" />
      <circle cx="-364" cy="135" r="1.1" fill="#fff6dc" opacity="0.55" />
      <circle cx="165" cy="96" r="0.9" fill="#fff6dc" opacity="0.55" />
      <g transform="translate(1071 171)">
        <path
          className="tw"
          style={{ animationDelay: '-0.5s' }}
          d="M0 -6.5Q0.9 -0.9 6.5 0Q0.9 0.9 0 6.5Q-0.9 0.9 -6.5 0Q-0.9 -0.9 0 -6.5z"
          fill="#fff6dc"
        />
      </g>
      <circle cx="-238" cy="98" r="0.9" fill="#fff6dc" opacity="1" />
      <circle cx="1295" cy="124" r="1.4" fill="#fff6dc" opacity="0.75" />
      <circle cx="952" cy="131" r="1.1" fill="#fff6dc" opacity="1" />
      <circle cx="942" cy="141" r="0.9" fill="#fff6dc" opacity="0.75" />
      <circle cx="941" cy="200" r="1.9" fill="#fff6dc" opacity="0.55" />
      <circle cx="1063" cy="161" r="1.4" fill="#fff6dc" opacity="1" />
      <circle cx="1131" cy="149" r="1.4" fill="#fff6dc" opacity="1" />
      <circle cx="1058" cy="111" r="1.4" fill="#fff6dc" opacity="1" />
      <g className="sw">
        <circle cx="884" cy="106" r="82" fill="url(#np-m)" />
        <path d="M896 74A34 34 0 1 0 916 124A28 28 0 0 1 896 74z" fill="#fff3cf" />
      </g>
      <path
        d="M-1400 262h1390c140 -34 330 -10 520 -16s250 -52 430 -44 330 26 510 0v120H-1400z"
        fill="#2c6470"
      />
      <path
        d="M-1400 274h1390c150 -14 330 0 520 -8s300 -30 470 -22 300 14 470 -4v90H-1400z"
        fill="#24545f"
      />
      <path
        d="M743.5 260.6C755.8 262.2 753.2 272.2 741.0 270.6C748.0 275.6 731.3 282.1 724.3 277.1C724.7 281.0 712.0 282.0 711.5 278.1C705.9 284.9 691.3 281.6 696.9 274.8C691.6 277.1 689.7 269.7 695.0 267.4C687.3 267.4 680.8 256.5 688.5 256.6C682.2 254.0 695.5 247.9 701.7 250.4C698.3 245.5 708.2 241.5 711.6 246.4C713.2 240.8 730.1 243.6 728.5 249.2C733.8 245.8 744.2 249.0 738.8 252.4C747.3 250.5 752.0 258.7 743.5 260.6z"
        fill="#1d4853"
      />
      <path
        d="M773.1 266.1C777.9 267.0 771.5 274.3 766.7 273.3C772.5 277.5 768.5 281.1 762.7 276.9C764.7 281.5 752.4 281.5 750.5 276.9C747.9 280.6 737.3 278.7 739.9 274.9C732.6 277.8 724.4 272.6 731.7 269.7C723.1 270.0 724.2 263.9 732.8 263.6C724.9 261.0 728.6 254.6 736.6 257.2C734.1 254.0 747.2 249.8 749.8 253.0C750.2 250.2 758.4 252.1 758.0 254.8C761.4 252.4 773.5 258.3 770.0 260.7C778.2 259.6 781.3 265.0 773.1 266.1z"
        fill="#1d4853"
      />
      <path
        d="M1129.3 250.6C1141.3 252.3 1134.6 259.4 1122.5 257.7C1132.2 262.8 1120.0 268.9 1110.3 263.8C1111.9 267.8 1094.3 269.4 1092.7 265.4C1087.5 271.6 1069.0 270.4 1074.3 264.2C1063.4 268.2 1059.0 257.7 1070.0 253.6C1062.9 253.2 1061.8 243.1 1068.8 243.5C1062.9 241.3 1070.5 237.4 1076.4 239.6C1073.0 235.6 1089.8 231.2 1093.3 235.1C1095.3 229.0 1111.3 227.9 1109.2 234.0C1117.5 228.5 1130.7 233.8 1122.5 239.4C1136.5 237.0 1143.3 248.3 1129.3 250.6z"
        fill="#1d4853"
      />
      <path
        d="M1333.0 249.4C1341.9 250.7 1333.1 260.3 1324.2 259.0C1333.2 264.6 1322.5 270.0 1313.6 264.4C1314.5 268.1 1295.9 271.6 1294.9 268.0C1291.4 272.0 1275.4 265.9 1278.9 261.9C1266.4 265.4 1254.6 256.7 1267.1 253.2C1260.5 253.1 1263.0 246.0 1269.7 246.1C1259.2 242.7 1270.8 234.4 1281.3 237.8C1278.0 233.0 1295.2 227.4 1298.5 232.3C1300.4 224.8 1312.2 225.6 1310.3 233.1C1317.9 227.6 1333.0 234.8 1325.5 240.4C1333.4 239.0 1340.9 248.0 1333.0 249.4z"
        fill="#1d4853"
      />
      <path
        d="M-121.8 260.2C-113.9 261.0 -116.0 272.4 -123.9 271.6C-114.3 277.0 -135.6 286.1 -145.2 280.7C-143.4 290.0 -164.7 292.7 -166.6 283.4C-171.0 288.0 -192.2 280.8 -187.8 276.2C-200.4 280.3 -206.6 272.2 -194.0 268.0C-207.5 268.6 -208.3 259.6 -194.8 259.0C-201.8 256.9 -193.9 245.1 -186.9 247.1C-191.0 242.6 -170.8 236.0 -166.7 240.5C-164.3 234.0 -136.0 235.9 -138.4 242.4C-129.7 238.2 -113.8 248.5 -122.5 252.7C-107.5 250.5 -106.8 258.0 -121.8 260.2z"
        fill="#1d4853"
      />
      <g transform="translate(944 250) scale(0.62)">
        <rect x="-6" y="-34" width="12" height="35" fill="#3f7480" />
        <path d="M-8 -33L0 -58L8 -33z" fill="#1d4853" />
        <rect x="6" y="-14" width="22" height="15" fill="#3f7480" />
        <path d="M3 -13L10 -25H26L32 -13z" fill="#1d4853" />
        <path
          d="M0 -58v-7M-2.5 -62.5h5"
          fill="none"
          stroke="#1d4853"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-25" r="2.6" fill="#ffc94d" />
        <rect x="12" y="-9" width="3" height="6" fill="#ffc94d" />
        <rect x="19" y="-9" width="3" height="6" fill="#ffc94d" />
      </g>
      <g transform="translate(978 252) scale(0.62)">
        <rect x="-12" y="-14" width="24" height="15" fill="#3f7480" />
        <path d="M-16 -13L0 -28L16 -13z" fill="#1d4853" />
        <rect x="-7" y="-10" width="5" height="6" fill="#ffc94d" />
        <rect x="3" y="-10" width="5" height="6" fill="#ffc94d" />
      </g>
      <g transform="translate(1004 253) scale(0.5)">
        <rect x="-12" y="-14" width="24" height="15" fill="#3f7480" />
        <path d="M-16 -13L0 -28L16 -13z" fill="#1d4853" />
        <rect x="-7" y="-10" width="5" height="6" fill="#ffc94d" />
        <rect x="3" y="-10" width="5" height="6" fill="#ffc94d" />
      </g>
      <path d="M-1400 282H1450v176H-1400z" fill="#1c4a66" />
      <path d="M-1400 300H1450v160H-1400z" fill="#194260" />
      <g className="wav">
        <path
          d="M852 288h34M830 297h50M846 306h30"
          fill="none"
          stroke="#ffeeb8"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".75"
        />
        <path
          d="M620 296h36M700 308h30M520 302h40M1010 298h40M1130 312h30M1240 298h44M1400 300h30M420 310h40M240 304h30M-120 300h40M-320 312h50"
          fill="none"
          stroke="#4f8fa3"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path
        d="M1450 288c-70 -10 -150 -8 -206 -2c-34 4 -62 8 -70 16c-6 8 10 14 30 18H1450z"
        fill="#1f5a58"
      />
      <path
        d="M1450 284c-70 -10 -150 -8 -204 -2c-32 4 -56 8 -62 14c30 -4 60 -2 110 0s110 6 156 6z"
        fill="#3d8a72"
      />
      {isMainGroupVisible ? (
        <g className="mn">
          <path
            d="M1006 312C1036 332 1060 336 1092 336S1150 332 1178 312L1164 312C1140 324 1116 328 1092 328S1044 324 1020 312z"
            fill="#8f3a55"
            opacity=".38"
          />
          <path
            d="M888 311c4 -10 24 -17 54 -20c30 -3 62 0 76 10c6 6 2 12 -8 14c-40 5 -88 4 -112 1c-7 -1 -11 -3 -10 -5z"
            fill="#1f5a58"
          />
          <path
            d="M892 306c8 -8 26 -13 50 -15c30 -3 60 0 74 9c-20 6 -96 12 -124 6z"
            fill="#3d8a72"
          />
          <path d="M884 316c-1 -8.0 3.0 -10 10.0 -10s10.4 3.0 10.0 10z" fill="#5f7488" />
          <path
            d="M886.8 311.0c1.6 -3.6 10.0 -4.0 12.0 -0.6c-4.0 -1.0 -8.0 -0.6 -12.0 0.6z"
            fill="#8aa0b0"
          />
          <path d="M906 319c-1 -6.4 2.2 -8 7.5 -8s7.8 2.4 7.5 8z" fill="#5f7488" />
          <path
            d="M908.1 315.0c1.2 -2.9 7.5 -3.2 9.0 -0.5c-3.0 -0.8 -6.0 -0.5 -9.0 0.5z"
            fill="#8aa0b0"
          />
          <path d="M930 320c-1 -7.2 3.3 -9 11.0 -9s11.4 2.7 11.0 9z" fill="#5f7488" />
          <path
            d="M933.1 315.5c1.8 -3.2 11.0 -3.6 13.2 -0.5c-4.4 -0.9 -8.8 -0.5 -13.2 0.5z"
            fill="#8aa0b0"
          />
          <path d="M962 320c-1 -6.4 2.4 -8 8.0 -8s8.3 2.4 8.0 8z" fill="#5f7488" />
          <path
            d="M964.2 316.0c1.3 -2.9 8.0 -3.2 9.6 -0.5c-3.2 -0.8 -6.4 -0.5 -9.6 0.5z"
            fill="#8aa0b0"
          />
          <g transform="translate(1008 300) scale(1)">
            <path d="M-17 24L-14 -4H15L19 24z" fill="#536a7e" />
            <path d="M-14 -4H15L15.5 2H-14.5z" fill="#8aa0b0" />
            <path
              d="M-15 9h32M-16 16h34M-4 2v7M7 2v7M-9 9v7M2 9v7M12 9v7M-4 16v8M8 16v8"
              fill="none"
              stroke="#3b5165"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g transform="translate(1176 300) scale(1)">
            <g transform="scale(-1 1)">
              <path d="M-17 24L-14 -4H15L19 24z" fill="#536a7e" />
              <path d="M-14 -4H15L15.5 2H-14.5z" fill="#8aa0b0" />
              <path
                d="M-15 9h32M-16 16h34M-4 2v7M7 2v7M-9 9v7M2 9v7M12 9v7M-4 16v8M8 16v8"
                fill="none"
                stroke="#3b5165"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
          <g transform="translate(1092 300) scale(1.02 1.02)">
            <g>
              <use href="#np-p" />
            </g>
          </g>
          <path d="M986 319c-1 -8.8 3.0 -11 10.0 -11s10.4 3.3 10.0 11z" fill="#5f7488" />
          <path
            d="M988.8 313.5c1.6 -4.0 10.0 -4.4 12.0 -0.7c-4.0 -1.1 -8.0 -0.7 -12.0 0.7z"
            fill="#8aa0b0"
          />
          <path d="M1180 322c-1 -9.6 3.3 -12 11.0 -12s11.4 3.6 11.0 12z" fill="#5f7488" />
          <path
            d="M1183.1 316.0c1.8 -4.3 11.0 -4.8 13.2 -0.7c-4.4 -1.2 -8.8 -0.7 -13.2 0.7z"
            fill="#8aa0b0"
          />
          <path d="M1204 320c-1 -6.4 2.2 -8 7.5 -8s7.8 2.4 7.5 8z" fill="#5f7488" />
          <path
            d="M1206.1 316.0c1.2 -2.9 7.5 -3.2 9.0 -0.5c-3.0 -0.8 -6.0 -0.5 -9.0 0.5z"
            fill="#8aa0b0"
          />
          <path
            d="M951.9 283.2C958.7 284.3 956.4 291.2 949.6 290.1C955.2 293.9 949.6 298.7 944.0 294.9C945.0 300.4 929.8 303.1 928.7 297.6C926.6 300.1 918.8 295.1 920.9 292.6C915.1 294.8 910.0 289.6 915.9 287.3C908.9 287.5 909.4 281.8 916.4 281.6C910.6 279.5 912.5 271.6 918.3 273.8C916.1 270.7 930.5 266.9 932.7 270.0C934.0 265.9 944.2 269.4 942.9 273.5C945.9 271.4 953.8 274.1 950.8 276.2C958.9 274.2 960.0 281.2 951.9 283.2z"
            fill="#1e5a57"
          />
          <path
            d="M948.0 281.3C954.7 282.6 951.9 288.4 945.3 287.0C947.8 288.9 939.9 292.2 937.4 290.3C938.5 293.8 931.7 293.4 930.6 289.9C929.1 291.8 917.3 289.2 918.8 287.3C916.1 288.2 914.1 283.3 916.9 282.5C910.5 282.3 910.2 278.5 916.6 278.7C913.3 277.5 917.2 272.8 920.5 274.0C918.5 272.0 925.2 270.9 927.1 273.0C927.7 268.8 938.1 267.6 937.5 271.7C941.8 268.7 948.1 274.1 943.8 277.0C948.0 276.5 952.3 280.8 948.0 281.3z"
            fill="#2d7d6c"
          />
          <path
            d="M937.7 277.4C941.4 278.0 938.8 280.2 935.1 279.5C936.9 280.6 934.7 282.5 932.9 281.4C933.4 282.6 927.1 283.4 926.7 282.3C925.1 284.3 920.4 283.2 921.9 281.2C918.7 282.4 915.6 280.1 918.9 278.8C916.0 278.8 916.8 275.4 919.7 275.4C918.0 274.7 920.2 272.4 921.9 273.0C920.8 271.8 925.0 270.9 926.0 272.1C926.4 270.3 932.5 271.2 932.1 272.9C933.9 271.9 938.1 273.6 936.3 274.5C940.5 274.0 942.0 276.9 937.7 277.4z"
            fill="#4fa583"
          />
          <circle cx="922" cy="280" r="1.9" fill="#ffd3e0" />
          <circle cx="934" cy="275" r="1.9" fill="#ffd3e0" />
          <circle cx="941" cy="284" r="1.9" fill="#ffd3e0" />
          <circle cx="928" cy="288" r="1.9" fill="#ffd3e0" />
          <circle cx="946" cy="279" r="1.9" fill="#ffd3e0" />
          <g transform="translate(978 297) scale(1)">
            <path
              d="M0 0V-70q0 -9 9 -9h9"
              fill="none"
              stroke="#4a2f3f"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M0 -58L10 -78"
              fill="none"
              stroke="#4a2f3f"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M-5 0h10"
              fill="none"
              stroke="#4a2f3f"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g transform="translate(1206 293) scale(1)">
            <path
              d="M0 0V-70q0 -9 -9 -9h-9"
              fill="none"
              stroke="#4a2f3f"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M0 -58L-10 -78"
              fill="none"
              stroke="#4a2f3f"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M-5 0h10"
              fill="none"
              stroke="#4a2f3f"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <ellipse cx="996" cy="234" rx="46" ry="46" fill="url(#np-l)" />
          <ellipse cx="1188" cy="230" rx="46" ry="46" fill="url(#np-l)" />
          <g transform="translate(996 234) scale(1)">
            <g transform="translate(0 0) scale(1 1)">
              <g>
                <use href="#np-t" />
              </g>
            </g>
          </g>
          <g transform="translate(1188 230) scale(1)">
            <g transform="translate(0 0) scale(1 1)">
              <g>
                <use href="#np-t" />
              </g>
            </g>
          </g>
        </g>
      ) : null}
      <g className="md">
        <g transform="translate(596 316) scale(0.8 0.8)">
          <g>
            <use href="#np-o" />
          </g>
        </g>
        <g transform="translate(650 322) scale(0.8 0.8)">
          <g>
            <use href="#np-n" />
          </g>
        </g>
        <g className="h" transform="translate(560 334) scale(0.72 0.72)">
          <g>
            <use href="#np-r" />
          </g>
        </g>
      </g>
      <g transform="translate(772 318) scale(1.25 1.25)">
        <g>
          <use href="#np-n" />
        </g>
      </g>
      <g className="h" transform="translate(772 314) scale(0.98 0.98)">
        <g>
          <use href="#np-c" />
        </g>
      </g>
      <g className="h" transform="translate(842 322) scale(0.95 0.95)">
        <g>
          <use href="#np-o" />
        </g>
      </g>
      <g className="h" transform="translate(1092 326) scale(0.85 0.85)">
        <g>
          <use href="#np-w" />
        </g>
      </g>
      <g transform="translate(1040 330) scale(0.7 0.7)">
        <g>
          <use href="#np-n" />
        </g>
      </g>
      <path
        d="M1450 306c-60 -8 -120 -4 -160 6c-60 14 -110 26 -210 28s-240 24 -400 20s-300 -20 -470 -14s-150 -10 -220 -14H-1400v130H1450z"
        fill="#2f7566"
      />
      <path
        d="M1450 318c-60 -8 -120 -4 -160 6c-60 14 -110 26 -210 28s-240 24 -400 20s-300 -20 -470 -14s-150 -10 -220 -14H-1400v120H1450z"
        fill="#286556"
      />
      <g className="h" transform="translate(1250 330) scale(0.9 0.9)">
        <g>
          <use href="#np-r" />
        </g>
      </g>
      <g transform="translate(1352 330) scale(1.3 1.3)">
        <g>
          <use href="#np-s" />
        </g>
      </g>
      <g className="h" transform="translate(1424 350) scale(1 1)">
        <g>
          <use href="#np-r" />
        </g>
      </g>
      <g className="lt">
        <g className="h" transform="translate(26 352) scale(1.05 1.05)">
          <g>
            <use href="#np-r" />
          </g>
        </g>
        <g className="h" transform="translate(66 356) scale(0.72 0.72)">
          <g>
            <use href="#np-r" />
          </g>
        </g>
      </g>
      <g className="xt">
        <g transform="translate(-360 350) scale(1.4 1.4)">
          <g>
            <use href="#np-s" />
          </g>
        </g>
        <g className="h" transform="translate(-230 352) scale(1.05 1.05)">
          <g>
            <use href="#np-r" />
          </g>
        </g>
        <g className="h" transform="translate(-190 356) scale(0.7 0.7)">
          <g>
            <use href="#np-r" />
          </g>
        </g>
      </g>
      <path
        d="M1250 372q-2 -7 -6 -10M1250 372q0 -9 2 -14M1250 372q3 -6 8 -8M1330 392q-2 -7 -6 -10M1330 392q0 -9 2 -14M1330 392q3 -6 8 -8M1400 410q-2 -7 -6 -10M1400 410q0 -9 2 -14M1400 410q3 -6 8 -8M1100 404q-2 -7 -6 -10M1100 404q0 -9 2 -14M1100 404q3 -6 8 -8M60 398q-2 -7 -6 -10M60 398q0 -9 2 -14M60 398q3 -6 8 -8M30 430q-2 -7 -6 -10M30 430q0 -9 2 -14M30 430q3 -6 8 -8M700 404q-2 -7 -6 -10M700 404q0 -9 2 -14M700 404q3 -6 8 -8M-140 390q-2 -7 -6 -10M-140 390q0 -9 2 -14M-140 390q3 -6 8 -8M-300 400q-2 -7 -6 -10M-300 400q0 -9 2 -14M-300 400q3 -6 8 -8"
        fill="none"
        stroke="#4fa583"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(1280 386) scale(1)">
        <path
          d="M0 0v-13"
          fill="none"
          stroke="#4fa583"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-15" r="4.2" fill="#d9c9f5" />
        <circle cx="0" cy="-15" r="1.7" fill="#f2bf3d" />
      </g>
      <g transform="translate(1366 416) scale(1)">
        <path
          d="M0 0v-13"
          fill="none"
          stroke="#4fa583"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-15" r="4.2" fill="#d9c9f5" />
        <circle cx="0" cy="-15" r="1.7" fill="#f2bf3d" />
      </g>
      <g transform="translate(1418 384) scale(1)">
        <path
          d="M0 0v-13"
          fill="none"
          stroke="#4fa583"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-15" r="4.2" fill="#d9c9f5" />
        <circle cx="0" cy="-15" r="1.7" fill="#f2bf3d" />
      </g>
      <g transform="translate(1222 402) scale(1)">
        <path
          d="M0 0v-13"
          fill="none"
          stroke="#4fa583"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-15" r="4.2" fill="#d9c9f5" />
        <circle cx="0" cy="-15" r="1.7" fill="#f2bf3d" />
      </g>
      <g transform="translate(80 424) scale(1)">
        <path
          d="M0 0v-13"
          fill="none"
          stroke="#4fa583"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-15" r="4.2" fill="#d9c9f5" />
        <circle cx="0" cy="-15" r="1.7" fill="#f2bf3d" />
      </g>
      <g transform="translate(44 404) scale(1)">
        <path
          d="M0 0v-13"
          fill="none"
          stroke="#4fa583"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-15" r="4.2" fill="#d9c9f5" />
        <circle cx="0" cy="-15" r="1.7" fill="#f2bf3d" />
      </g>
      <g transform="translate(744 238)">
        <g className="fly" style={{ animationDelay: '0s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(812 206)">
        <g className="fly" style={{ animationDelay: '-1.3s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(884 272)">
        <g className="fly" style={{ animationDelay: '-2.2s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(1030 184)">
        <g className="fly" style={{ animationDelay: '-3.1s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(1226 262)">
        <g className="fly" style={{ animationDelay: '-0.7s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(1262 214)">
        <g className="fly" style={{ animationDelay: '-2.7s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(1180 190)">
        <g className="fly" style={{ animationDelay: '-1.9s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(1300 290)">
        <g className="fly" style={{ animationDelay: '-3.6s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(1402 276)">
        <g className="fly" style={{ animationDelay: '-0.4s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(1100 276)">
        <g className="fly" style={{ animationDelay: '-2.4s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(-260 250)">
        <g className="fly" style={{ animationDelay: '-1s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(-120 290)">
        <g className="fly" style={{ animationDelay: '-2s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
      <g transform="translate(70 300)">
        <g className="fly" style={{ animationDelay: '-3s' }}>
          <circle cx="0" cy="0" r="11" fill="url(#np-f)" />
          <circle cx="0" cy="0" r="2.4" fill="#fdf6a8" />
        </g>
      </g>
    </svg>
  )
}
