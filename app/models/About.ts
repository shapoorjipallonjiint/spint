import mongoose from "mongoose";

const aboutSchema = new mongoose.Schema({
    metaTitle: {
        type: String,
        required: true
    },
    metaTitle_ar: {
        type: String,
    },
    metaDescription: {
        type: String,
        required: true
    },
    metaDescription_ar: {
        type: String,
    },
    script: { type: String },
    script_ar: { type: String },
    banner: {
        type: String,
        required: true
    },
    bannerAlt: {
        type: String,
    },
    bannerAlt_ar: {
        type: String,
    },
    pageTitle: {
        type: String,
        required: true
    },
    pageTitle_ar: {
        type: String,
    },
    firstSection: {
        title: {
            type: String,
            required: true
        },
        title_ar: {
            type: String,
        },
        description: {
            type: String,
            required: true
        },
        description_ar: {
            type: String,
        },
        items: [{
            number: {
                type: String,
            },
            number_ar: {
                type: String,
            },
            value: {
                type: String,
            },
            value_ar: {
                type: String,
            },
        }]
    },
    secondSection: {
        title: {
            type: String,
            required: true
        },
        title_ar: {
            type: String
        },
        subTitle: {
            type: String,
        },
        subTitle_ar: {
            type: String,
        },
        description: {
            type: String,
        },
        description_ar: {
            type: String,
        },
        items: [{
            letter: {
                type: String
            },
            letter_ar: {
                type: String
            },
            title: {
                type: String
            },
            title_ar: {
                type: String
            },
            subTitle: {
                type: String
            },
            subTitle_ar: {
                type: String
            },
            description: {
                type: String
            },
            description_ar: {
                type: String
            }
        }]
    },
    thirdSection: {
        title: {
            type: String,
            required: true
        },
        title_ar: {
            type: String,
        },
        items: [{
            title: {
                type: String,
            },
            title_ar: {
                type: String,
            },
            description: {
                type: String,
            },
            description_ar: {
                type: String,
            }
        }]
    },
    fourthSection: {
        title: {
            type: String,
            required: true
        },
        title_ar: {
            type: String,
        },
        items: [{
            year: {
                type: String,
            },
            year_ar: {
                type: String,
            },
            description: {
                type: String,
            },
            description_ar: {
                type: String,
            },
            title: {
                type: String,
            },
            title_ar: {
                type: String,
            },
            images: [{
                image: {
                    type: String,
                },
                imageAlt: {
                    type: String,
                },
                imageAlt_ar: {
                    type: String,
                },
                title: {
                    type: String,
                },
                title_ar: {
                    type: String,
                },
                // optional, shown under the title on the image (frontend hides it when empty)
                subtitle: {
                    type: String,
                },
                subtitle_ar: {
                    type: String,
                },
            }]
        }],
    },
    fifthSection: {
        title: {
            type: String,
            required: true
        },
        title_ar: {
            type: String
        },
        buttonText: {
            type: String,
            required: true
        },
        buttonText_ar: {
            type: String,
        },
        buttonLink: {
            type: String,
            required: true
        },
        buttonLink_ar: {
            type: String,
        }
    },
    // "Our Clients" logo slider (frontend: about/sections/OurClients). New and optional (logos default undefined),
    // so existing documents are not touched until it is saved from the admin; the slider is hidden while empty.
    clientsSection: {
        title: { type: String },
        title_ar: { type: String },
        logos: {
            type: [{
                logo: { type: String },
                name: { type: String }, // client name, used as the logo's alt text
                name_ar: { type: String },
            }],
            default: undefined,
        },
    },
})

export default mongoose.models.About || mongoose.model("About", aboutSchema);