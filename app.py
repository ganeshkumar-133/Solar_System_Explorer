import streamlit as st
from components import render_solar_system
from config import APP_TITLE

st.set_page_config(page_title=APP_TITLE.title(), page_icon="🪐", layout="wide")
st.markdown("""<style>
header,footer,[data-testid="stToolbar"],[data-testid="stDecoration"]{display:none!important}
.stApp{background:#02040c}
.block-container,[data-testid="stMainBlockContainer"]{padding:0!important;max-width:100%!important}
iframe{display:block;width:100%;height:100vh!important;height:100dvh!important;border:0}
</style>""", unsafe_allow_html=True)
try:
    render_solar_system()
except FileNotFoundError as err:
    st.error(str(err))
