import { AvatarOptions } from "../data/avatarOptions";
import { skinTones } from "../data/avatarOptions";
import { EventBus } from "../game/EventBus";
import React, {useState} from "react";
import { Home } from "lucide-react";
import AvatarPreview from "./AvatarPreview";
import "./Intro.css";
import "./avatarCustomizationPage.css";


//change between the different layers so that you can chnage them separately
function LayerPicker({ label, layerName, options, currentIndex, onChange }) {
    const cycle = (direction) => {
        const newIndex = (currentIndex + direction + options.length) % options.length;
        const frameKey = options[newIndex];
        onChange(layerName, newIndex, frameKey);
        EventBus.emit('avatar-preview-update', { [layerName]: frameKey });
    };

    return (
        <div className="picker-row">
            <span>{label}</span>  {/*the title of what we are changing*/}
            <button className = "picker-row-button" onClick={() => cycle(-1)}>◀</button>
            <button className = "picker-row-button" onClick={() => cycle(1)}>▶</button>
        </div>
    );
}

function TonePicker({ tones, currentIndex, onChange }) {
    const cycle = (dir) => {
        const newIndex = (currentIndex + dir + tones.length) % tones.length;
        const tint = tones[newIndex];
        onChange(newIndex, tint);
        EventBus.emit('avatar-preview-update', { tint });
    };

    return (
        <div className="picker-row">
            <span>Skin tone</span>
            <button className= "picker-row-button" onClick={() => cycle(-1)}>◀</button>
            <button className= "picker-row-button" onClick={() => cycle(1)}>▶</button>
        </div>
    );
}

function SexPicker({ currentSex, onChange }) {
    const select = (sex) => {
        onChange(sex);
        EventBus.emit('avatar-preview-update', { sex });
    };

    return (
        <div className="picker-row sex-picker-row">
            <span>Sex</span>
            <button className={currentSex === 'F' ? 'selected' : ''} onClick={() => select('F')}
            >Female</button>
            <button className={currentSex === 'M' ? 'selected' : ''} onClick={() => select('M')}
            >Male</button>
        </div>
    );
}

export default function AvatarCustomizationPage({ initialConfig, onConfirm , onGoHome}) {
    const [draftConfig, setDraftConfig] = useState(initialConfig);
    const [indices, setIndices] = useState({ hair: 0, top: 0, bottom: 0 , body:0, tint:0});
    const [name, setName] = useState("");  // name lives here now
    const [showNameError, setShowNameError] = useState(false);
    const canConfirm = name.trim().length > 0;

    function handleNameChange(e) {
        const raw = e.target.value;

        // keep only letters and spaces — removes numbers, symbols
        const lettersOnly = raw.replace(/[^a-zA-Z ]/g, "");

        // capitalize first letter
        const formatted = lettersOnly.length > 0
            ? lettersOnly.charAt(0).toUpperCase() + lettersOnly.slice(1).toLowerCase()
            : "";

        setName(formatted);
        if (formatted.trim().length > 0) setShowNameError(false); // clear error once they start typing validly
    }

        function handleConfirmClick() {
        if (!canConfirm) {
            setShowNameError(true); // trigger the red glow
            return;
        }
        onConfirm(draftConfig, name.trim());
    }

    return (
        
        <div className="customization-page"> 
            {/* Home button  */}
            <button
                className="levels-home-btn"
                onClick={onGoHome}
                aria-label="Back to home"
            >
                <Home size={20} />
            </button>


            <div className="preview-panel">                   
                <div className="preview-frame"> 
                    <h2 className = ".preview-frame-title">Style your Avatar</h2>          
                    <AvatarPreview mode="body" />                 
                </div>
            </div>

            <div className="picker-panel">   
                <div className="picker-row name-picker-row">
                    <span>Name your Avatar</span>
                    <input
                        className="name-input"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        maxLength={20}
                    />
                     {showNameError && (
                        <span className="name-error-text">Please enter a name</span>
                    )}
                </div>                    
                {Object.entries(AvatarOptions).map(([layerName, options]) => (
                    <LayerPicker
                        key={layerName}
                        label={layerName}
                        layerName={layerName}
                        options={options}
                        currentIndex={indices[layerName]}
                        onChange={(layer, idx, frameKey) => {
                            setIndices(prev => ({ ...prev, [layer]: idx }));
                            setDraftConfig(prev => ({ ...prev, [layer]: frameKey }));
                        }}
                    />
                ))}
                <TonePicker
                    tones={skinTones}
                    currentIndex={indices.tint ?? 0}
                    onChange={(idx, tint) => {
                        setIndices(prev => ({ ...prev, tint: idx }));
                        setDraftConfig(prev => ({ ...prev, tint }));
                    }}
                />

                <SexPicker
                    currentSex = {draftConfig.sex ?? 'F'}
                    onChange={(sex) => {
                        setDraftConfig(prev=> ({...prev,sex}));
                    }}
                />
                {/**submit the final configuration of the avatar */}
                <button className = "picker-row-Cbutton"onClick={handleConfirmClick}>
                    Confirm
                </button>
            </div>
        </div>
    );
}