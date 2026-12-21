"""Where the factory finds things. Run ./fetch_data.sh once to download the source data into factory/.data."""
import os
ROOT = os.path.dirname(os.path.abspath(__file__))      # factory/
REPO = os.path.dirname(ROOT)                            # the app
DATA = os.path.join(ROOT, '.data')                      # downloaded sources, not in git
DAYS = os.path.join(ROOT, 'ru', 'days')
NAT = os.path.join(ROOT, 'naturalness')
WORDS = os.path.join(ROOT, 'wordlist')
