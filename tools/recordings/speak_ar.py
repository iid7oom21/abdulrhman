"""Render a UTF-8 Arabic transcript locally. No network or account is used."""
from pathlib import Path
import argparse
import ctypes as C
import wave
import espeakng_loader as loader

args=argparse.ArgumentParser()
args.add_argument('input',type=Path);args.add_argument('output',type=Path)
args.add_argument('--language',default='ar');args.add_argument('--speed',type=int,default=145)
a=args.parse_args()
api=C.CDLL(loader.get_library_path())
api.espeak_Initialize.argtypes=[C.c_int,C.c_int,C.c_char_p,C.c_int]
rate=api.espeak_Initialize(2,0,str(Path(loader.get_library_path()).parent).encode(),0)
assert rate>0
callback=C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.c_void_p)
samples=[]
@callback
def capture(ptr,n,event):
    if ptr and n:samples.append(C.string_at(ptr,n*2))
    return 0
api.espeak_SetSynthCallback.argtypes=[callback]
api.espeak_SetSynthCallback(capture);assert api.espeak_SetVoiceByName(a.language.encode())==0
api.espeak_SetParameter(1,a.speed,0)
txt=a.input.read_text().encode()
api.espeak_Synth.argtypes=[C.c_char_p,C.c_size_t,C.c_uint,C.c_int,C.c_uint,C.c_uint,C.c_void_p,C.c_void_p]
assert api.espeak_Synth(txt,len(txt)+1,0,1,0,1,None,None)==0
api.espeak_Synchronize();api.espeak_Terminate()
assert samples
with wave.open(str(a.output),'wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(b''.join(samples))
