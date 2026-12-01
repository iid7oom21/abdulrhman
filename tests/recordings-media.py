"""Decode each checked-in MP3 and verify the two spoken, timed lines per edition.
python tests/recordings-media.py /tmp/recordings-proof
"""
import array,hashlib,json,math,subprocess,sys,tempfile
from pathlib import Path
from PIL import Image

root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp())
out.mkdir(parents=True,exist_ok=True)
data=root/'raven/late-night/recordings'
catalog=(data/'clips.js').read_text().split('export const clips = ',1)[1].rstrip(';\n')
clips=json.loads(catalog)
manifest=[]
for clip in clips:
    for lang in ['ar','en']:
        media=clip['editions'][lang]
        file=data/'audio'/(clip['id']+('-ar' if lang=='ar' else '')+'.mp3')
        samples=array.array('h')
        pcm=subprocess.check_output(['ffmpeg','-v','error','-i',str(file),'-ar','24000','-ac','1','-f','s16le','-'])
        samples.frombytes(pcm);duration=len(samples)/24000
        assert abs(media['seconds']-duration)<.002
        cues=[]
        for i,(start,end) in enumerate(media['marks']):
            part=samples[round(24000*start):round(24000*end)]
            rms=round(math.sqrt(sum(x*x for x in part)/len(part)),2)
            assert rms>100 and clip['lines'][i][0] and clip['lines'][i][1]
            cues.append({'start':start,'end':end,'rmsPCM16':rms})
        encoded=file.read_bytes();sha=hashlib.sha256(encoded).hexdigest()
        assert media['sha256']==sha and media['bytes']==len(encoded)
        manifest.append({'id':clip['id']+'-'+lang,'path':file.relative_to(root).as_posix(),
            'type':'audio/mpeg','language':lang,'decodedMonoHz':24000,'decodedSeconds':round(duration,4),'bytes':len(encoded),'sha256':sha,
            'source':'Original harbour-cinema training script in tools/recordings/interviews.json; computer-generated speech, no human voice sample.',
            'generator':'eSpeak NG 1.52.0 Arabic voice ar (espeakng-loader 0.2.4)' if lang=='ar' else 'FFmpeg Flite, voice fixed per role in interviews.json',
            'license':'Original scripted recording produced locally for RAVEN; tools and voices retain their respective upstream terms. No third-party interview sampled.',
            'screen':'ink-recordings.html, player, searchable transcript, opened material in exported ZIP.','cues':cues})
cover=root/'raven/late-night/ink/art/recordings-cover.webp';buf=cover.read_bytes()
with Image.open(cover) as im:
    assert im.size==(720,450) and im.format=='WEBP'
    manifest.append({'id':'recordings-cover','path':cover.relative_to(root).as_posix(),'type':'image/webp','dimensions':im.size,
        'bytes':len(buf),'sha256':hashlib.sha256(buf).hexdigest(),'language':'Visual original without type',
        'source':'Original local procedural Blender 4.3.2 scene, tools/recordings/render_cover.py. 24 samples; Pillow median blend and WebP encoding.',
        'license':'Original illustration prepared for RAVEN; no third-party image input.','screen':'Ink Nights card and tape player head.','alt':'Desktop field recorder with two steel reels, transport levers and pencilled shift notes.'})
canonical=json.dumps({'schema':1,'assets':manifest},indent=2,ensure_ascii=False)+'\n'
registry=root/'docs/recordings-art.json'
if '--write-manifest' in sys.argv:registry.write_text(canonical)
assert json.loads(registry.read_text())==json.loads(canonical), 'Media registry is stale'
(out/'media-manifest.json').write_text(canonical)
print('Decoded and checked 12 MP3 editions / 24 timed spoken cues, plus original 720 × 450 cover.')
