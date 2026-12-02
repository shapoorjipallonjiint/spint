import mongoose, { InferSchemaType } from "mongoose";

const projectSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
  },
  metaTitle_ar: {
    type: String
  },
  metaDescription: {
    type: String,
  },
  metaDescription_ar: {
    type: String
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
  },
  pageTitle_ar: {
    type: String
  },
  firstSection: {
    items: [{
      number: { type: String },
      number_ar: { type: String },
      value: { type: String },
      value_ar: { type: String },
    }]
  },
  projects: [{
    slug: {
      type: String,
      required: true,
      unique: true,
    },

    metaTitle: { type: String },
    metaTitle_ar: { type: String },

    metaDescription: { type: String },
    metaDescription_ar: { type: String },
    script: { type: String },
    script_ar: { type: String },

    // hidden from the website (admin eye toggle). No default: missing means visible,
    // so existing projects are not touched until toggled
    isHidden: { type: Boolean },

    thumbnail: { type: String },
    thumbnailAlt: { type: String },
    thumbnailAlt_ar: { type: String },

    // certification emblem (e.g. LEED Gold) on the project's listing card: a CertificationBadge _id picked from
    // admin Projects > Certifications. Empty / missing = no badge.
    certificationBadgeId: { type: String },

    images: [{ type: String }],

    firstSection: {
      title: { type: String },
      title_ar: { type: String },

      subTitle: { type: String },
      subTitle_ar: { type: String },

      coverImage: { type: String },
      coverImageAlt: { type: String },
      coverImageAlt_ar: { type: String },

      // optional extra banner images shown next to coverImage (coverImage stays the first one).
      // default: undefined so existing projects are never touched until images are actually added
      additionalCoverImages: {
        type: [{
          image: { type: String },
          imageAlt: { type: String },
          imageAlt_ar: { type: String },
        }],
        default: undefined,
      },

      // how the banner shows several cover images: "landscape" (slider) or "portrait" (equal split).
      // No default: missing means "landscape", so existing projects are not touched until saved with a choice
      coverLayout: { type: String, enum: ["landscape", "portrait"] },

      status: { type: String },
    },

    secondSection: {
      title: { type: String },
      title_ar: { type: String },

      location: {
        type: String,
        required: true,
      },

      sector: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Sector",
        required: true,
      }],

      service: [
        {
          serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true,
          },

          // hidden on the website for this project only (tab + projects filter); content is kept.
          // Missing (older projects) means visible.
          hidden: { type: Boolean, default: false },

          firstSection: {
            title: { type: String },
            title_ar: { type: String },
            description: { type: String },
            description_ar: { type: String },
          },

          secondSection: {
            title: { type: String },
            title_ar: { type: String },
            description: { type: String },
            description_ar: { type: String },
          },

          // MEP only: "accordion" (items) or "list" (secondSection title + description).
          // Missing/empty means "accordion" so existing projects render as before.
          mepDisplayType: { type: String, enum: ["accordion", "list"] },
          // MEP accordion only: optional heading shown above the accordion rows
          accordionTitle: { type: String },

          items:[{
            title:{type:String},
            description:{type:String},
          }],
          images:[{
            url:{type:String}
          }]
        }
      ],

      status: { type: String },

      project: { type: String },
      project_ar: { type: String },

      items: [
        {
          key: { type: String },
          key_ar: { type: String },
          value: { type: String },
          value_ar: { type: String },
          // eye toggle in the admin: kept in the CMS but not shown on the site (missing = shown)
          hidden: { type: Boolean },
        },
      ],
    },

    thirdSection: {
      title: { type: String },
      title_ar: { type: String },

      items: [
        {
          number: { type: String },
          number_ar: { type: String },
          value: { type: String },
          value_ar: { type: String },
        },
      ],
    },

    fourthSection: {
      title: { type: String },
      title_ar: { type: String },

      description: { type: String },
      description_ar: { type: String },

      scopeDescription: { type: String },
      scopeDescription_ar: { type: String },
    },

    sixthSection: {
      title: { type: String },
      title_ar: { type: String },

      subTitle: { type: String },
      subTitle_ar: { type: String },

      email: { type: String },
      email_ar: { type: String },
    },
  }]
})

export type ProjectType = InferSchemaType<typeof projectSchema>;

export default mongoose.models.Project || mongoose.model("Project", projectSchema);